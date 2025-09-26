"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const morgan_1 = __importDefault(require("morgan"));
const swagger_js_1 = require("./infrastructure/swagger.js");
const auth_routes_1 = require("./modules/auth/auth.routes");
const email_routes_1 = require("./modules/email/email.routes");
const prisma_1 = require("./infrastructure/prisma");
const elasticsearch_1 = require("./infrastructure/elasticsearch");
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json({ limit: '5mb' }));
app.use((0, morgan_1.default)('dev'));
(0, swagger_js_1.registerSwagger)(app);
app.use('/auth', auth_routes_1.router);
app.use('/emails', email_routes_1.router);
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
    const db = await prisma_1.prisma.$queryRaw `SELECT 1`;
    res.json({ ok: true, db });
});
const port = Number(process.env.PORT || 3001);
app.listen(port, async () => {
    try {
        await (0, elasticsearch_1.ensureEmailIndex)();
    }
    catch (e) {
        console.warn('Elasticsearch not ready yet; continuing without index.');
    }
    console.log(`Onebox backend listening on :${port}`);
});
//# sourceMappingURL=index.js.map