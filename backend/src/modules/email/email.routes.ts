import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../infrastructure/prisma';
import { requireAuth } from '../auth/auth.routes';
import { esClient } from '../../infrastructure/elasticsearch';
import { sendEmail } from './smtp';

export const router = Router();

router.use(requireAuth);

// GET /emails?query=&category=&folder=&read=&from=&to=&limit=&cursor=
router.get('/', async (req, res) => {
  const { query, category, folder, read, from, to, limit = '20', cursor } = req.query as Record<string, string | undefined>;
  const take = Math.min(Number(limit || 20), 100);

  // If query provided, use Elasticsearch, else DB
  if (query) {
    const index = process.env.ELASTICSEARCH_INDEX || 'emails';
    const es = await esClient.search({
      index,
      query: {
        multi_match: { query, fields: ['subject^2', 'textBody', 'snippet'] }
      },
      size: take
    });
    const ids = (es.hits.hits as any[]).map(h => h._source.id as string);
    const emails = await prisma.email.findMany({ where: { id: { in: ids } }, orderBy: { date: 'desc' } });
    return res.json({ items: emails, nextCursor: null });
  }

  const where: any = {};
  if (category) where.category = category as any;
  if (folder) {
    const f = await prisma.folder.findUnique({ where: { slug: folder } });
    if (f) where.folderId = f.id; else where.folderId = '___none___';
  }
  if (read !== undefined) where.isRead = read === 'true';
  if (from) where.from = from;
  if (to) where.to = to;

  const items = await prisma.email.findMany({
    where,
    orderBy: { date: 'desc' },
    take: take + 1,
    ...(cursor ? { skip: 1, cursor: { id: cursor } } : {})
  });
  const hasMore = items.length > take;
  return res.json({ items: hasMore ? items.slice(0, -1) : items, nextCursor: hasMore ? items[items.length - 2].id : null });
});

// GET /emails/:id
router.get('/:id', async (req, res) => {
  const email = await prisma.email.findUnique({ where: { id: req.params.id } });
  if (!email) return res.status(404).json({ message: 'Not found' });
  res.json(email);
});

// POST /emails (send)
const sendSchema = z.object({
  from: z.string().email(),
  to: z.string(),
  subject: z.string(),
  text: z.string().optional(),
  html: z.string().optional()
});

router.post('/', async (req, res) => {
  const parsed = sendSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error.flatten());
  const info = await sendEmail(parsed.data);
  res.json({ messageId: info.messageId });
});

// PUT /emails/:id
const updateSchema = z.object({
  isRead: z.boolean().optional(),
  folder: z.string().optional()
});
router.put('/:id', async (req, res) => {
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error.flatten());
  const data: any = {};
  if (typeof parsed.data.isRead === 'boolean') data.isRead = parsed.data.isRead;
  if (parsed.data.folder) {
    const f = await prisma.folder.findUnique({ where: { slug: parsed.data.folder } });
    data.folderId = f?.id || null;
  }
  const updated = await prisma.email.update({ where: { id: req.params.id }, data });
  res.json(updated);
});

// GET /emails/categories
router.get('/categories/list', async (_req, res) => {
  res.json([
    'INTERESTED',
    'MEETING_BOOKED',
    'NOT_INTERESTED',
    'SPAM',
    'OUT_OF_OFFICE',
    'UNCATEGORIZED'
  ]);
});

// Alias: GET /categories
router.get('/categories', async (_req, res) => {
  res.json([
    'INTERESTED',
    'MEETING_BOOKED',
    'NOT_INTERESTED',
    'SPAM',
    'OUT_OF_OFFICE',
    'UNCATEGORIZED'
  ]);
});


