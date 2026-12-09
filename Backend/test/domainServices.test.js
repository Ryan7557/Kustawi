const test = require('node:test');
const assert = require('node:assert/strict');
const { KnowledgeRetriever } = require('../src/services/knowledge/knowledgeRetriever');
const { CourseRecommendationService } = require('../src/services/courses/courseRecommendationService');
const { EnquiryService } = require('../src/services/enquiries/enquiryService');

function knowledgeClient(tables) {
  return {
    from(table) {
      return {
        select(selection) {
          assert.ok(selection === '*' || typeof selection === 'string');
          return {
            limit: async () => ({ data: tables[table] || [], error: null }),
          };
        },
      };
    },
  };
}

test('retrieves only allowlisted course and campus fields', async () => {
  const retriever = new KnowledgeRetriever({
    client: knowledgeClient({
      courses: [{
        slug: 'ai-literacy',
        name: 'AI Literacy',
        category: 'Artificial Intelligence',
        description: 'Practical AI use',
        internal_notes: 'must not enter prompt',
      }],
    }),
    logger: { warn() {} },
  });
  const results = await retriever.retrieve('AI literacy course at the Harare campus');
  assert.equal(results.filter((item) => item.source.startsWith('course:')).length, 1);
  assert.equal(results.filter((item) => item.source === 'KIT campus information').length, 2);
  assert.equal(results.some((item) => item.content.includes('must not enter prompt')), false);
});

test('returns organization-approved campus locations even without a database connection', async () => {
  const retriever = new KnowledgeRetriever({ client: null });
  const results = await retriever.retrieve('Where are KIT campuses located?');
  assert.deepEqual(results.map((item) => item.content), [
    'Groombridge Campus is in Harare, Zimbabwe.',
    'Harare CBD Campus is in Zimbabwe.',
  ]);
});

test('lists the KIT website course catalog when the optional database catalog is unavailable', async () => {
  const retriever = new KnowledgeRetriever({ client: null });
  const results = await retriever.retrieve('What courses do you offer?');
  assert.deepEqual(results.map((item) => item.source), [
    'course: Applied AI for Business',
    'course: AI Technical Add-on',
    'course: Advanced AI',
    'course: Cybersecurity Professional',
  ]);
  assert.equal(results.some((item) => item.content.includes('No coding background is needed')), true);
});

test('does not add campus context to unrelated questions containing where', async () => {
  const retriever = new KnowledgeRetriever({ client: null });
  assert.deepEqual(await retriever.retrieve('Where do neural networks learn patterns?'), []);
});

test('lists a bounded course catalog even when course names do not match the question wording', async () => {
  const retriever = new KnowledgeRetriever({
    client: knowledgeClient({
      courses: [
        { slug: 'euc', name: 'End User Computing', description: 'Office applications' },
        { slug: 'software', name: 'Software Development', description: 'Build software' },
        { slug: 'cyber', name: 'Cybersecurity', description: 'Secure systems' },
      ],
    }),
    logger: { warn() {} },
  });
  const results = await retriever.retrieve('What courses do you offer?', { limit: 2 });
  assert.deepEqual(results.map((item) => item.source), [
    'course: End User Computing',
    'course: Software Development',
  ]);
});

test('course recommendation only returns retrieved course documents', async () => {
  const service = new CourseRecommendationService({
    knowledgeRetriever: {
      retrieve: async () => [
        { source: 'course: Cybersecurity', content: 'approved' },
        { source: 'campus: Groombridge Campus', content: 'approved' },
      ],
    },
  });
  assert.deepEqual(await service.recommend('security'), [
    { source: 'course: Cybersecurity', content: 'approved' },
  ]);
});

test('enquiry processing validates and normalizes data without persistence', () => {
  const service = new EnquiryService();
  assert.deepEqual(service.process({
    kind: 'corporate',
    name: ' KIT Partner ',
    email: 'training@example.test',
    interest: 'Cybersecurity',
    message: 'We need professional staff training.',
  }), {
    kind: 'corporate',
    name: 'KIT Partner',
    email: 'training@example.test',
    interest: 'Cybersecurity',
    message: 'We need professional staff training.',
  });
  assert.throws(
    () => service.process({ kind: 'student', name: 'x', email: 'not-an-email' }),
    (error) => error.code === 'INVALID_ENQUIRY' && error.status === 400,
  );
});
