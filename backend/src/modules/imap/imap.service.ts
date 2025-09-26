import { ImapFlow } from 'imapflow';
import { prisma } from '../../infrastructure/prisma';
import { Queue } from 'bullmq';
import { redis } from '../../infrastructure/redis';

export const syncQueue = new Queue('email-sync', { connection: redis });

export async function startImapIdleForAccount(accountId: string) {
  const account = await prisma.emailAccount.findUnique({ where: { id: accountId } });
  if (!account) return;

  const client = new ImapFlow({
    host: account.imapHost,
    port: account.imapPort,
    secure: account.imapSecure,
    auth: { user: account.username, pass: account.passwordEnc }
  });

  await client.connect();

  // sync last 30 days
  const since = new Date(Date.now() - 30 * 24 * 3600 * 1000);
  await client.mailboxOpen('INBOX');
  for await (const msg of client.fetch({ since }, { envelope: true, source: true as any })) {
    await syncQueue.add('ingest', { accountId, msg }, { removeOnComplete: true, removeOnFail: 100 });
  }

  client.on('exists', async () => {
    for await (const msg of client.fetch({ seen: false }, { envelope: true, source: true as any })) {
      await syncQueue.add('ingest', { accountId, msg }, { removeOnComplete: true, removeOnFail: 100 });
    }
  });

  // keep IDLE
  (async () => {
    while (true) {
      try {
        await client.idle();
      } catch (e) {
        await new Promise(r => setTimeout(r, 2000));
        if ((e as any)?.code === 'ClientClosedError') break;
      }
    }
  })();
}


