/**
 * Contact form -> Gmail inbox.
 * Sends through the owner's own Gmail account with an app password, so no other
 * service sees the message. Settings (.env.local here, Environment Variables on Vercel):
 *   GMAIL_USER          the Gmail address that sends and receives
 *   GMAIL_APP_PASSWORD  16-letter app password from myaccount.google.com/apppasswords
 *   CONTACT_TO          optional: deliver to another address
 */
const nodemailer = require('nodemailer');

const LIMITS = { name: 100, email: 200, message: 5000 };
const EMAIL = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/;

// At most 5 messages per visitor in 10 minutes (per warm server instance)
const WINDOW_MS = 10 * 60 * 1000;
const MAX_MESSAGES = 5;
const recent = new Map();
function isRateLimited(ip) {
    const now = Date.now();
    const times = (recent.get(ip) || []).filter((t) => now - t < WINDOW_MS);
    if (times.length >= MAX_MESSAGES) return true;
    if (recent.size > 1000) recent.clear();
    recent.set(ip, [...times, now]);
    return false;
}

module.exports = async function handler(req, res) {
    if (req.method === 'OPTIONS') {
        res.setHeader('Allow', 'POST, OPTIONS');
        return res.status(204).end();
    }
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST, OPTIONS');
        return res.status(405).json({ error: 'Method not allowed. Use POST.' });
    }

    let body = req.body;
    if (typeof body === 'string') {
        try { body = JSON.parse(body); } catch { body = null; }
    }
    if (!body || typeof body !== 'object') return res.status(400).json({ error: 'Invalid request.' });

    // a field people never see: only bots fill it in, and they are told it worked
    if (body.website) return res.status(200).json({ ok: true });

    const text = (key) => (typeof body[key] === 'string' ? body[key].trim() : '');
    const name = text('name').replace(/\s+/g, ' ');
    const email = text('email');
    const message = text('message');
    if (!name || !message || !EMAIL.test(email)) {
        return res.status(400).json({ error: 'Please fill in all fields with a valid email.' });
    }
    if (name.length > LIMITS.name || email.length > LIMITS.email || message.length > LIMITS.message) {
        return res.status(400).json({ error: `Please keep your message under ${LIMITS.message} characters.` });
    }

    const user = (process.env.GMAIL_USER || '').trim();
    const pass = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s/g, '');
    if (!user || !pass) return res.status(503).json({ error: 'Email sending is not set up yet.', code: 'not_configured' });

    const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket?.remoteAddress || 'unknown';
    if (isRateLimited(ip)) return res.status(429).json({ error: 'You have sent several messages already. Please try again in a few minutes.' });

    try {
        await nodemailer.createTransport({
            service: 'gmail',
            auth: { user, pass },
            connectionTimeout: 8000,
            greetingTimeout: 8000,
            socketTimeout: 10000
        }).sendMail({
            from: { name: 'Portfolio contact form', address: user },
            to: (process.env.CONTACT_TO || '').trim() || user,
            replyTo: { name, address: email },        // "Reply" in Gmail answers the visitor
            subject: `Portfolio message from ${name}`,
            text: `${message}\n\n--\nName: ${name}\nEmail: ${email}\nSent from the contact form on your portfolio.`
        });
        return res.status(200).json({ ok: true });
    } catch (err) {
        console.error('Contact form: sending failed:', err.code || err.message);
        return res.status(502).json({ error: 'Your message could not be sent right now.' });
    }
};
