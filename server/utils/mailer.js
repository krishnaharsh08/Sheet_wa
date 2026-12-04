const nodemailer = require('nodemailer');

const isConfigured = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

let transporter;
const getTransporter = () => {
    if (!transporter) {
        const port = Number(process.env.SMTP_PORT) || 587;
        transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port,
            secure: port === 465, // 465 = implicit TLS, 587 = STARTTLS
            auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        });
    }
    return transporter;
};

// Sends an email through any SMTP provider (Brevo, Gmail app password, Resend SMTP...).
// In development without SMTP settings it prints the message to the server console instead.
const sendMail = async ({ to, subject, text }) => {
    if (!isConfigured()) {
        if (process.env.NODE_ENV === 'production') {
            throw new Error('Email is not configured on the server (set SMTP_HOST, SMTP_USER, SMTP_PASS)');
        }
        console.log(`\n[DEV MAIL] To: ${to}\nSubject: ${subject}\n${text}\n`);
        return;
    }
    await getTransporter().sendMail({
        from: process.env.MAIL_FROM || process.env.SMTP_USER,
        to,
        subject,
        text,
    });
};

module.exports = { sendMail, isConfigured };
