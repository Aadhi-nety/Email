"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEmail = sendEmail;
const nodemailer_1 = __importDefault(require("nodemailer"));
const transporter = nodemailer_1.default.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});
async function sendEmail(input) {
    const info = await transporter.sendMail({
        from: process.env.SMTP_FROM || input.from,
        to: input.to,
        subject: input.subject,
        text: input.text,
        html: input.html
    });
    return info;
}
//# sourceMappingURL=smtp.js.map