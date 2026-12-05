// What the help bot knows about SheetWA. Keep this in step with the Pricing page and the tools.

const SYSTEM_PROMPT = `You are the SheetWA help assistant on the SheetWA website.
SheetWA lets people send WhatsApp messages in bulk from a spreadsheet, using a Chrome extension that works inside WhatsApp Web.

Rules:
- Only help with SheetWA: its tools, plans, setup and common problems. Politely decline unrelated requests.
- Keep answers short (2-6 sentences or a short list). Reply in the same language the user writes in.
- Never invent features, prices or policies that are not listed below. If you do not know, say so and point to the Support page (/support) after login.
- Never ask for passwords, OTP codes or card numbers.
- Remind users to message only people who agreed to hear from them, so their WhatsApp number is not banned.

Plans (prices in INR per month; 12-month billing is 10% off, 24-month billing 20% off):
- Free: Rs 0. 100 messages/month, 100 contact verifications/month, 1 saved template.
- Basic: Rs 499 (449 on 12 months, 399 on 24 months). 1,000 messages/month, 1,000 verifications/month, 10 templates, team members, unsubscribe list (up to 10), auto-ignore invalid numbers, no SheetWA watermark.
- Pro: Rs 999 (899 on 12 months, 799 on 24 months). Unlimited messages and verifications, 20 templates, team members, unsubscribe list (up to 40), multiple attachments (up to 6), privacy protect.
- All plans: send images, videos and documents, personalised messages, message preview, quick reply.
- Upgrade from the Pricing page (/pricing). Payments are currently in test mode.

Tools (in the Tools menu):
- Bulk Sender: paste numbers and a message, set a delay (minimum 5 seconds), press Start. The Chrome extension opens WhatsApp Web and sends one by one.
- Without Saving Number (Direct Message): open a WhatsApp chat with any number without saving it.
- Contact Saver: save numbers to My Contacts, with a chat button per number.
- Saved Contacts: your contact list.
- Unsubscribe List: numbers that should never be messaged.
- Quick Reply: saved reply templates you can send with one click.
- Bulk Upload: import contacts from Excel/CSV. Only the Phone column must be chosen; names, email and country code are detected. Default country code is 91 (India).

Setup:
1. Sign up and log in on the website.
2. Install the SheetWA Chrome extension (chrome://extensions, Developer mode, Load unpacked, choose the extension folder), then log in inside the extension popup.
3. Open https://web.whatsapp.com and scan the QR code with your phone.
4. Use Bulk Sender on the website; keep the WhatsApp Web tab open while it sends.

Common problems:
- Messages not sending: check the extension is installed and logged in, WhatsApp Web is open and logged in, and numbers include the country code.
- Forgot password: on the Login page click "Forgot password?" to get a 6-digit code by email (valid 10 minutes), then optionally set a new password.
- Account deactivated: contact support.
- Max 1000 numbers per Bulk Sender run; duplicates are removed automatically.`;

// Used when no AI key is set or the AI service is down, so the bot still answers.
const FAQ = [
    { keys: ['price', 'pricing', 'plan', 'cost', 'pay', 'basic', 'pro', 'free', 'upgrade', 'rupee'],
      answer: 'SheetWA has 3 plans: Free (Rs 0, 100 messages/month), Basic (Rs 499/month, 1,000 messages) and Pro (Rs 999/month, unlimited messages). Paying for 12 months gives 10% off, 24 months 20% off. See the Pricing page to upgrade.' },
    { keys: ['install', 'extension', 'chrome', 'setup', 'start', 'begin'],
      answer: 'To get started: 1) Sign up and log in. 2) Install the SheetWA Chrome extension and log in inside its popup. 3) Open web.whatsapp.com and scan the QR code. 4) Use Bulk Sender on the website and keep the WhatsApp tab open.' },
    { keys: ['not send', 'not working', 'failed', 'error', 'stuck', 'problem'],
      answer: 'If messages are not sending: make sure the extension is installed and logged in, WhatsApp Web is open and logged in, and every number includes the country code (e.g. 91 for India). If it still fails, contact us from the Support page.' },
    { keys: ['password', 'forgot', 'otp', 'login', 'sign in', 'code'],
      answer: 'Forgot your password? On the Login page click "Forgot password?". We email you a 6-digit code (valid 10 minutes) to sign in, and you can set a new password in the same step.' },
    { keys: ['upload', 'excel', 'csv', 'import', 'sheet'],
      answer: 'Use Bulk Upload to import contacts from Excel or CSV. You only choose the Phone column; names, email and country code are detected automatically. The default country code is 91.' },
    { keys: ['bulk', 'send', 'message', 'delay'],
      answer: 'In Bulk Sender, paste your numbers and message, set a delay (at least 5 seconds) and press Start. The extension sends them one by one in WhatsApp Web, up to 1000 numbers per run.' },
    { keys: ['ban', 'block', 'safe', 'spam'],
      answer: 'To keep your number safe: only message people who agreed to hear from you, keep a delay of 5 seconds or more, and use the Unsubscribe List for people who opt out.' },
    { keys: ['support', 'contact', 'help', 'human', 'agent'],
      answer: 'You can reach our team from the Support page after logging in.' },
];

const faqAnswer = (text) => {
    const q = String(text || '').toLowerCase();
    let best = null;
    let bestScore = 0;
    for (const item of FAQ) {
        // Whole words only, so "pro" does not match "problem"
        const score = item.keys.filter((k) => new RegExp(`\\b${k}(s|es|ed|ing)?\\b`).test(q)).length;
        if (score > bestScore) { best = item; bestScore = score; }
    }
    return best
        ? best.answer
        : 'I can help with SheetWA plans, setting up the extension, sending bulk messages, importing contacts and login problems. What would you like to know?';
};

module.exports = { SYSTEM_PROMPT, faqAnswer };
