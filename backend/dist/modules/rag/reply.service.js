"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.suggestReplies = suggestReplies;
const elasticsearch_1 = require("../../infrastructure/elasticsearch");
const openai_1 = __importDefault(require("openai"));
const openai = new openai_1.default({ apiKey: process.env.OPENAI_API_KEY });
async function suggestReplies(context) {
    const index = process.env.ELASTICSEARCH_INDEX || 'emails';
    const es = await elasticsearch_1.esClient.search({
        index,
        query: { multi_match: { query: context.query, fields: ['subject^2', 'textBody', 'snippet'] } },
        size: context.topK || 5
    });
    const docs = es.hits.hits.map(h => h._source).slice(0, context.topK || 5);
    const prompt = `You are an assistant that drafts short, professional email replies. Given similar past emails below, propose 3 brief reply suggestions in bullet points.\n\nContext:\n${docs.map((d, i) => `${i + 1}. ${d.subject} — ${d.textBody?.slice(0, 400)}`).join('\n')}\n\nUser query: ${context.query}`;
    const resp = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7
    });
    return resp.choices[0]?.message?.content || '';
}
//# sourceMappingURL=reply.service.js.map