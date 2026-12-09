const { AiError } = require('../../utils/aiErrors');
const { buildPrompt } = require('./promptBuilder');
const { getLatestUserMessage, normalizeMessages } = require('../conversations/conversationManager');
const { requestsCourseCatalog } = require('../knowledge/knowledgeRetriever');

const NO_KNOWLEDGE_RESPONSE =
  "I couldn't find approved KIT information to confirm that. Please contact KIT admissions for the latest details.";

const KIT_SPECIFIC_TERMS = /\b(kustawi|kit|course|courses|program|programmes|programme|tuition|fees?|price|cost|campus|campuses|admissions?|enrol(?:l)?ment|apply|application|entry\s+requirements?|prerequisites?|intake|study\s+at|offer(?:s|ed)?|available\s+at|duration|timetable|(?:corporate|individual|professional|staff|employee|team)\s+(?:training|development|workshop|course)|(?:training|workshop|professional\s+development)\s+(?:options?|program(?:me)?s?|course|for\s+(?:my|our|your)\s+(?:team|staff|company|business)))\b/i;

const ORGANIZATIONAL_TRAINING_REQUEST =
  /\b(?:do|does|can|could|would)\s+(?:you|KIT)\s+(?:offer|provide|run|deliver|teach|have|train)\b.{0,100}\b(?:training|workshops?|courses?|programmes?|programs?|staff|employees?|team)\b/i;
const ORGANIZATIONAL_TRAINING_AUDIENCE =
  /\b(?:corporate|companies|company|business(?:es)?|organisations?|organizations?|staff|employees?|my\s+team|our\s+team)\b.{0,80}\b(?:train|training|workshops?|courses?|programmes?|programs?|develop(?:ment)?)\b/i;

function requiresApprovedKnowledge(query) {
  return KIT_SPECIFIC_TERMS.test(query) ||
    ORGANIZATIONAL_TRAINING_REQUEST.test(query) ||
    ORGANIZATIONAL_TRAINING_AUDIENCE.test(query);
}

class ChatService {
  constructor({ provider, knowledgeRetriever, logger = console }) {
    this.provider = provider;
    this.knowledgeRetriever = knowledgeRetriever;
    this.logger = logger;
  }

  async *stream(messages, { signal } = {}) {
    const history = normalizeMessages(messages);
    const query = getLatestUserMessage(history);
    const documents = await this.knowledgeRetriever.retrieve(query);
    if (documents.length === 0 && requiresApprovedKnowledge(query)) {
      yield NO_KNOWLEDGE_RESPONSE;
      return;
    }

    let receivedText = false;
    try {
      for await (const delta of this.provider.stream(buildPrompt(history, documents), { signal })) {
        if (typeof delta !== 'string') {
          throw new AiError(
            'AI_INVALID_RESPONSE',
            'The assistant returned an invalid response.',
            502,
          );
        }
        if (delta) {
          receivedText = true;
          yield delta;
        }
      }
    } catch (error) {
      if (error?.code !== 'AI_RATE_LIMITED' || receivedText || !requestsCourseCatalog(query)) {
        throw error;
      }

      const courses = documents
        .filter((document) => document.source.startsWith('course:'))
        .map((document) => {
          try {
            const course = JSON.parse(document.content);
            return `- **${course.name}**${course.description ? `: ${course.description}` : ''}`;
          } catch {
            return `- ${document.source.slice('course: '.length)}`;
          }
        });
      if (courses.length === 0) throw error;

      this.logger.warn('Gemini rate limited; returning approved course catalog.', {
        code: error.code,
      });
      yield `The AI assistant is temporarily busy, but here are the courses currently listed by KIT:\n\n${courses.join('\n')}\n\nFor current schedules, fees, or entry requirements, please contact KIT admissions.`;
      return;
    }

    if (!receivedText) {
      throw new AiError(
        'AI_INVALID_RESPONSE',
        'The assistant returned an empty response.',
        502,
      );
    }
  }
}

module.exports = { ChatService, NO_KNOWLEDGE_RESPONSE, requiresApprovedKnowledge };
