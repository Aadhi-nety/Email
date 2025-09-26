"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.esClient = void 0;
exports.ensureEmailIndex = ensureEmailIndex;
const elasticsearch_1 = require("@elastic/elasticsearch");
const node = process.env.ELASTICSEARCH_NODE || 'http://localhost:9200';
exports.esClient = new elasticsearch_1.Client({ node, tls: node.startsWith('https') ? { rejectUnauthorized: false } : undefined });
async function ensureEmailIndex() {
    const index = process.env.ELASTICSEARCH_INDEX || 'emails';
    try {
        const existsResponse = await exports.esClient.indices.exists({ index });
        const exists = existsResponse.statusCode ? existsResponse.statusCode === 200 : !!existsResponse;
        if (!exists) {
            await exports.esClient.indices.create({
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
    }
    catch (e) {
        // ignore init errors; startup will continue
    }
}
//# sourceMappingURL=elasticsearch.js.map