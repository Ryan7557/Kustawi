const { createClient } = require('@supabase/supabase-js');

const COURSE_FIELDS = ['slug', 'name', 'category', 'duration', 'price', 'description'];
const MAX_FIELD_LENGTH = 1000;
const GENERIC_QUERY_TERMS = new Set([
  'about',
  'are',
  'can',
  'do',
  'does',
  'for',
  'how',
  'me',
  'our',
  'the',
  'what',
  'where',
  'which',
  'you',
]);
const APPROVED_COURSES = Object.freeze([
  {
    slug: 'applied-ai-for-business',
    name: 'Applied AI for Business',
    category: 'Artificial Intelligence',
    description: 'A practical, non-technical introduction to using AI tools and strategies to solve real business problems. No coding background is needed.',
  },
  {
    slug: 'ai-technical-add-on',
    name: 'AI Technical Add-on',
    category: 'Artificial Intelligence',
    description: 'An optional hands-on module for participants who want to understand how AI tools are built and connected.',
  },
  {
    slug: 'advanced-ai',
    name: 'Advanced AI',
    category: 'Artificial Intelligence',
    description: 'A deeper programme for professionals and technical teams who want to design, deploy and manage AI solutions at scale.',
  },
  {
    slug: 'cybersecurity-professional',
    name: 'Cybersecurity Professional',
    category: 'Cybersecurity',
    description: 'Job-focused training in protecting systems, data and people from modern cyber threats.',
  },
]);
const APPROVED_CAMPUS_FACTS = Object.freeze([
  {
    source: 'KIT campus information',
    content: 'Groombridge Campus is in Harare, Zimbabwe.',
  },
  {
    source: 'KIT campus information',
    content: 'Harare CBD Campus is in Zimbabwe.',
  },
]);

function tokenize(value) {
  return String(value || '')
    .toLowerCase()
    .match(/[a-z0-9]{3,}/g) || [];
}

function safeFields(record, allowedFields) {
  return Object.fromEntries(
    allowedFields
      .filter((field) => typeof record?.[field] === 'string' || typeof record?.[field] === 'number')
      .map((field) => [field, String(record[field]).slice(0, MAX_FIELD_LENGTH)]),
  );
}

function scoreRecord(record, query) {
  const queryTerms = new Set(
    tokenize(query).filter((term) => !GENERIC_QUERY_TERMS.has(term)),
  );
  const recordTerms = new Set(tokenize(Object.values(record).join(' ')));
  let score = 0;
  for (const term of queryTerms) {
    if (recordTerms.has(term)) score += 1;
  }
  return score;
}

function requestsCourseCatalog(query) {
  return /\b(?:what|which|list|show|available|offer(?:ed)?|have)\b.{0,50}\b(?:courses?|program(?:me)?s?|training|classes)\b|\b(?:courses?|program(?:me)?s?)\s+(?:do\s+you\s+offer|available|offered|at\s+kit)\b/i.test(query);
}

class KnowledgeRetriever {
  constructor({ client, logger = console }) {
    this.client = client;
    this.logger = logger;
  }

  async retrieve(query, { limit = 5 } = {}) {
    const storedCourses = this.client
      ? await this.readTable('courses', 'slug,name,category,duration,price,description', COURSE_FIELDS)
      : [];
    const courses = storedCourses.length > 0 ? storedCourses : APPROVED_COURSES;

    const rankedCourses = courses
      .map((record) => ({ record: safeFields(record, COURSE_FIELDS), score: scoreRecord(record, query) }))
      .filter(({ record, score }) => score > 0 && record.name)
      .sort((a, b) => b.score - a.score)
      .map(({ record }) => ({ source: `course: ${record.name}`, content: JSON.stringify(record) }));
    const courseMatches = requestsCourseCatalog(query)
      ? courses
          .map((record) => safeFields(record, COURSE_FIELDS))
          .filter((record) => record.name)
          .slice(0, limit)
          .map((record) => ({ source: `course: ${record.name}`, content: JSON.stringify(record) }))
      : rankedCourses.slice(0, limit);

    const wantsCampus =
      /\b(campus|campuses|Harare|Groombridge)\b/i.test(query) ||
      /\bKIT\b.{0,60}\b(where|located|location)\b/i.test(query) ||
      /\b(where|located|location)\b.{0,60}\bKIT\b/i.test(query);
    const campusMatches = wantsCampus
      ? APPROVED_CAMPUS_FACTS
      : [];

    return [...courseMatches, ...campusMatches].slice(0, Math.max(limit, APPROVED_CAMPUS_FACTS.length) + 5);
  }

  async readTable(table, selection, allowedFields) {
    try {
      const { data, error } = await this.client.from(table).select(selection).limit(50);
      if (error) throw error;
      return Array.isArray(data)
        ? data.filter((row) => row && typeof row === 'object').map((row) => safeFields(row, allowedFields))
        : [];
    } catch {
      this.logger.warn('KIT knowledge source unavailable', { source: table });
      return [];
    }
  }
}

function createDefaultKnowledgeRetriever(env = process.env, logger = console) {
  const url = (env.SUPABASE_URL || '').trim();
  const key = (env.SUPABASE_PUBLISHABLE_KEY || '').trim();
  if (!url && !key) return new KnowledgeRetriever({ client: null, logger });
  if (!url || !key) {
    throw new Error('SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY must be configured together.');
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(url);
  } catch {
    throw new Error('SUPABASE_URL must be a valid URL.');
  }
  if (parsedUrl.protocol !== 'https:' && parsedUrl.hostname !== 'localhost') {
    throw new Error('SUPABASE_URL must use HTTPS outside localhost.');
  }

  return new KnowledgeRetriever({
    client: createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    }),
    logger,
  });
}

module.exports = {
  KnowledgeRetriever,
  createDefaultKnowledgeRetriever,
  requestsCourseCatalog,
};
