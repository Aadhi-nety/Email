import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { registerSwagger } from './infrastructure/swagger.js';
import { router as authRouter } from './modules/auth/auth.routes';
import { router as emailRouter } from './modules/email/email.routes';
import { prisma } from './infrastructure/prisma';
import { ensureEmailIndex } from './infrastructure/elasticsearch';

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(morgan('dev'));

registerSwagger(app);

app.use('/auth', authRouter);
app.use('/emails', emailRouter);
app.get('/', (_req, res) => {
  res.json({
    message: 'Onebox API',
    docs: '/docs',
    health: '/health',
    auth: ['/auth/register', '/auth/login'],
    emails: ['/emails', '/emails/:id', '/emails/categories']
  });
});
app.get('/favicon.ico', (_req, res) => res.status(204).end());
app.get('/categories', (_req, res) => {
  res.json([
    'INTERESTED',
    'MEETING_BOOKED',
    'NOT_INTERESTED',
    'SPAM',
    'OUT_OF_OFFICE',
    'UNCATEGORIZED'
  ]);
});

app.get('/health', async (_req, res) => {
  const db = await prisma.$queryRaw`SELECT 1`;
  res.json({ ok: true, db });
});

const port = Number(process.env.PORT || 3001);
app.listen(port, async () => {
  try {
    await ensureEmailIndex();
  } catch (e) {
    console.warn('Elasticsearch not ready yet; continuing without index.');
  }
  console.log(`Onebox backend listening on :${port}`);
});


