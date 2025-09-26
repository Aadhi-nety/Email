import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

export async function sendEmail(input: { from: string; to: string; subject: string; text?: string; html?: string }) {
  const info = await transporter.sendMail({
    from: process.env.SMTP_FROM || input.from,
    to: input.to,
    subject: input.subject,
    text: input.text,
    html: input.html
  });
  return info;
}



