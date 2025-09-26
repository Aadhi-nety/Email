"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const prisma_1 = require("../../infrastructure/prisma");
const auth_routes_1 = require("../auth/auth.routes");
const elasticsearch_1 = require("../../infrastructure/elasticsearch");
const smtp_1 = require("./smtp");
exports.router = (0, express_1.Router)();
exports.router.use(auth_routes_1.requireAuth);
// GET /emails?query=&category=&folder=&read=&from=&to=&limit=&cursor=
exports.router.get('/', async (req, res) => {
    const { query, category, folder, read, from, to, limit = '20', cursor } = req.query;
    const take = Math.min(Number(limit || 20), 100);
    // If query provided, use Elasticsearch, else DB
    if (query) {
        const index = process.env.ELASTICSEARCH_INDEX || 'emails';
        const es = await elasticsearch_1.esClient.search({
            index,
            query: {
                multi_match: { query, fields: ['subject^2', 'textBody', 'snippet'] }
            },
            size: take
        });
        const ids = es.hits.hits.map(h => h._source.id);
        const emails = await prisma_1.prisma.email.findMany({ where: { id: { in: ids } }, orderBy: { date: 'desc' } });
        return res.json({ items: emails, nextCursor: null });
    }
    const where = {};
    if (category)
        where.category = category;
    if (folder) {
        const f = await prisma_1.prisma.folder.findUnique({ where: { slug: folder } });
        if (f)
            where.folderId = f.id;
        else
            where.folderId = '___none___';
    }
    if (read !== undefined)
        where.isRead = read === 'true';
    if (from)
        where.from = from;
    if (to)
        where.to = to;
    const items = await prisma_1.prisma.email.findMany({
        where,
        orderBy: { date: 'desc' },
        take: take + 1,
        ...(cursor ? { skip: 1, cursor: { id: cursor } } : {})
    });
    const hasMore = items.length > take;
    return res.json({ items: hasMore ? items.slice(0, -1) : items, nextCursor: hasMore ? items[items.length - 2].id : null });
});
// GET /emails/:id
exports.router.get('/:id', async (req, res) => {
    const email = await prisma_1.prisma.email.findUnique({ where: { id: req.params.id } });
    if (!email)
        return res.status(404).json({ message: 'Not found' });
    res.json(email);
});
// POST /emails (send)
const sendSchema = zod_1.z.object({
    from: zod_1.z.string().email(),
    to: zod_1.z.string(),
    subject: zod_1.z.string(),
    text: zod_1.z.string().optional(),
    html: zod_1.z.string().optional()
});
exports.router.post('/', async (req, res) => {
    const parsed = sendSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json(parsed.error.flatten());
    const info = await (0, smtp_1.sendEmail)(parsed.data);
    res.json({ messageId: info.messageId });
});
// PUT /emails/:id
const updateSchema = zod_1.z.object({
    isRead: zod_1.z.boolean().optional(),
    folder: zod_1.z.string().optional()
});
exports.router.put('/:id', async (req, res) => {
    const parsed = updateSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json(parsed.error.flatten());
    const data = {};
    if (typeof parsed.data.isRead === 'boolean')
        data.isRead = parsed.data.isRead;
    if (parsed.data.folder) {
        const f = await prisma_1.prisma.folder.findUnique({ where: { slug: parsed.data.folder } });
        data.folderId = f?.id || null;
    }
    const updated = await prisma_1.prisma.email.update({ where: { id: req.params.id }, data });
    res.json(updated);
});
// GET /emails/categories
exports.router.get('/categories/list', async (_req, res) => {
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
exports.router.get('/categories', async (_req, res) => {
    res.json([
        'INTERESTED',
        'MEETING_BOOKED',
        'NOT_INTERESTED',
        'SPAM',
        'OUT_OF_OFFICE',
        'UNCATEGORIZED'
    ]);
});
//# sourceMappingURL=email.routes.js.map