import { esClient } from '../../infrastructure/elasticsearch';
import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function suggestReplies(context: { query: string; topK?: number }) {
  const index = process.env.ELASTICSEARCH_INDEX || 'emails';
  const es = await esClient.search({
    index,
    query: { multi_match: { query: context.query, fields: ['subject^2', 'textBody', 'snippet'] } },
    size: context.topK || 5
  });
  const docs = (es.hits.hits as any[]).map(h => h._source).slice(0, context.topK || 5);
  const prompt = `You are an assistant that drafts short, professional email replies. Given similar past emails below, propose 3 brief reply suggestions in bullet points.\n\nContext:\n${docs.map((d: any, i: number) => `${i+1}. ${d.subject} — ${d.textBody?.slice(0, 400)}`).join('\n')}\n\nUser query: ${context.query}`;

  const resp = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.7
  });
  return resp.choices[0]?.message?.content || '';
}



