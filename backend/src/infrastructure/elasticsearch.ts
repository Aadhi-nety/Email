import { Client } from '@elastic/elasticsearch';

const node = process.env.ELASTICSEARCH_NODE || 'http://localhost:9200';
export const esClient = new Client({ node, tls: node.startsWith('https') ? { rejectUnauthorized: false } : undefined } as any);

export async function ensureEmailIndex() {
  const index = process.env.ELASTICSEARCH_INDEX || 'emails';
  try {
    const existsResponse = await esClient.indices.exists({ index });
    const exists = (existsResponse as any).statusCode ? (existsResponse as any).statusCode === 200 : !!existsResponse;
    if (!exists) {
      await esClient.indices.create({
        index,
        mappings: {
          properties: {
            id: { type: 'keyword' },
            accountId: { type: 'keyword' },
            subject: { type: 'text' },
            from: { type: 'keyword' },
            to: { type: 'keyword' },
            date: { type: 'date' },
            snippet: { type: 'text' },
            textBody: { type: 'text' },
            category: { type: 'keyword' }
          }
        }
      });
    }
  } catch (e) {
    // ignore init errors; startup will continue
  }
}


