"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.categorizeEmail = categorizeEmail;
const openai_1 = __importDefault(require("openai"));
const prisma_1 = require("../../infrastructure/prisma");
const axios_1 = __importDefault(require("axios"));
const openai = new openai_1.default({ apiKey: process.env.OPENAI_API_KEY });
const labels = ['INTERESTED', 'MEETING_BOOKED', 'NOT_INTERESTED', 'SPAM', 'OUT_OF_OFFICE', 'UNCATEGORIZED'];
async function categorizeEmail(emailId) {
    const email = await prisma_1.prisma.email.findUnique({ where: { id: emailId } });
    if (!email)
        return;
    const prompt = `Classify this email into one of: ${labels.join(', ')}. Reply ONLY with the label.\nSubject: ${email.subject}\nFrom: ${email.from}\nBody: ${email.textBody?.slice(0, 4000)}`;
    let label = 'UNCATEGORIZED';
    try {
        const res = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0
        });
        label = (res.choices[0]?.message?.content || '').trim().toUpperCase();
        if (!labels.includes(label))
            label = 'UNCATEGORIZED';
    }
    catch { }
    const updated = await prisma_1.prisma.email.update({ where: { id: emailId }, data: { category: label } });
    if (label === 'INTERESTED') {
        if (process.env.SLACK_WEBHOOK_URL) {
            await axios_1.default.post(process.env.SLACK_WEBHOOK_URL, { text: `Interested: ${updated.subject} from ${updated.from}` });
        }
        if (process.env.INTERESTED_WEBHOOK_URL) {
            await axios_1.default.post(process.env.INTERESTED_WEBHOOK_URL, { id: updated.id, subject: updated.subject, from: updated.from });
        }
    }
}
//# sourceMappingURL=categorize.service.js.map