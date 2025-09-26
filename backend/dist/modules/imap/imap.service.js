"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.syncQueue = void 0;
exports.startImapIdleForAccount = startImapIdleForAccount;
const imapflow_1 = require("imapflow");
const prisma_1 = require("../../infrastructure/prisma");
const bullmq_1 = require("bullmq");
const redis_1 = require("../../infrastructure/redis");
exports.syncQueue = new bullmq_1.Queue('email-sync', { connection: redis_1.redis });
async function startImapIdleForAccount(accountId) {
    const account = await prisma_1.prisma.emailAccount.findUnique({ where: { id: accountId } });
    if (!account)
        return;
    const client = new imapflow_1.ImapFlow({
        host: account.imapHost,
        port: account.imapPort,
        secure: account.imapSecure,
        auth: { user: account.username, pass: account.passwordEnc }
    });
    await client.connect();
    // sync last 30 days
    const since = new Date(Date.now() - 30 * 24 * 3600 * 1000);
    await client.mailboxOpen('INBOX');
    for await (const msg of client.fetch({ since }, { envelope: true, source: true })) {
        await exports.syncQueue.add('ingest', { accountId, msg }, { removeOnComplete: true, removeOnFail: 100 });
    }
    client.on('exists', async () => {
        for await (const msg of client.fetch({ seen: false }, { envelope: true, source: true })) {
            await exports.syncQueue.add('ingest', { accountId, msg }, { removeOnComplete: true, removeOnFail: 100 });
        }
    });
    // keep IDLE
    (async () => {
        while (true) {
            try {
                await client.idle();
            }
            catch (e) {
                await new Promise(r => setTimeout(r, 2000));
                if (e?.code === 'ClientClosedError')
                    break;
            }
        }
    })();
}
//# sourceMappingURL=imap.service.js.map