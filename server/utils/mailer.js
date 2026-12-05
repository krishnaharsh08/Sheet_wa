const nodemailer = require('nodemailer');

// Two ways to send email:
// 1. Brevo HTTP API (BREVO_API_KEY) - works on Render's free plan, which blocks SMTP ports.
// 2. SMTP (SMTP_HOST / SMTP_USER / SMTP_PASS) - fine on your own computer or paid hosting.
const useBrevo = () => Boolean(process.env.BREVO_API_KEY);
const useSmtp = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
const isConfigured = () => useBrevo() || useSmtp();

// "SheetWA <me@gmail.com>" -> { name: 'SheetWA', email: 'me@gmail.com' }
const parseFrom = (value) => {
    const raw = String(value || '').trim();
    const match = raw.match(/^(.*)<([^>]+)>$/);
    if (match) return { name: match[1].trim().replace(/^"|"$/g, '') || 'SheetWA', email: match[2].trim() };
    return { name: 'SheetWA', email: raw };
};

const sendWithBrevo = async ({ to, subject, text }) => {
    const sender = parseFrom(process.env.MAIL_FROM);
    if (!sender.email) throw new Error('MAIL_FROM must be set to the sender address verified in Brevo');

    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            accept: 'application/json',
            'api-key': process.env.BREVO_API_KEY,
        },
        body: JSON.stringify({ sender, to: [{ email: to }], subject, textContent: text }),
        signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
        const body = await response.text();
        throw new Error(`Brevo ${response.status}: ${body.slice(0, 300)}`);
    }
};

let transporter;
const getTransporter = () => {
    if (!transporter) {
        const port = Number(process.env.SMTP_PORT) || 587;
        transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port,
            secure: port === 465, // 465 = implicit TLS, 587 = STARTTLS
            auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
            connectionTimeout: 15000,
        });
    }
    return transporter;
};

// In development without any email settings, the message is printed to the server console instead.
const sendMail = async ({ to, subject, text }) => {
    if (useBrevo()) return sendWithBrevo({ to, subject, text });

    if (useSmtp()) {
        await getTransporter().sendMail({ from: process.env.MAIL_FROM || process.env.SMTP_USER, to, subject, text });
        return;
    }

    if (process.env.NODE_ENV === 'production') {
        throw new Error('Email is not configured on the server (set BREVO_API_KEY and MAIL_FROM)');
    }
    console.log(`\n[DEV MAIL] To: ${to}\nSubject: ${subject}\n${text}\n`);
};

module.exports = { sendMail, isConfigured };
