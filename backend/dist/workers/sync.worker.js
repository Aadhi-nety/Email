"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.syncEvents = exports.syncWorker = void 0;
const bullmq_1 = require("bullmq");
const redis_1 = require("../infrastructure/redis");
const prisma_1 = require("../infrastructure/prisma");
const elasticsearch_1 = require("../infrastructure/elasticsearch");
const index = process.env.ELASTICSEARCH_INDEX || 'emails';
exports.syncWorker = new bullmq_1.Worker('email-sync', async (job) => {
    const { accountId, msg } = job.data;
    const envelope = msg.envelope;
    const text = msg.source.toString();
    const snippet = text.slice(0, 280);
    const messageId = envelope['message-id'] || envelope.messageId || Date.now().toString();
    const email = await prisma_1.prisma.email.upsert({
        where: { messageId },
        update: {},
        create: {
            accountId,
            messageId,
            subject: envelope.subject || '(no subject)',
            from: (envelope.from?.[0]?.address) || '',
            to: (envelope.to?.map((t) => t.address).join(',')) || '',
            date: new Date(envelope.date || Date.now()),
            snippet,
            textBody: text
        }
    });
    await elasticsearch_1.esClient.index({ index, id: email.id, document: {
            id: email.id,
            accountId: email.accountId,
            subject: email.subject,
            from: email.from,
            to: email.to,
            date: email.date,
            snippet: email.snippet,
            textBody: email.textBody,
            category: email.category
        } });
    return email.id;
}, { connection: redis_1.redis });
exports.syncEvents = new bullmq_1.QueueEvents('email-sync', { connection: redis_1.redis });
//# sourceMappingURL=sync.worker.js.map