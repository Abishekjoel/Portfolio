const knowledge = require('./knowledge.json');

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_MODEL = 'openai/gpt-oss-20b';
const BACKUP_MODEL = 'openai/gpt-oss-120b'; // has its own limits at Groq: used when the first is busy
const MAX_QUESTION_CHARS = 500;
const MAX_HISTORY_ITEMS = 6;
const MAX_TOKENS = 700; // includes the model's own reasoning

// Simple in-memory per-IP rate limit for warm serverless instances
const rateLimitMap = new Map();
const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX_REQUESTS = 20;

function isRateLimited(ip) {
    const now = Date.now();
    const entry = rateLimitMap.get(ip);
    if (!entry || now - entry.windowStart > RATE_WINDOW_MS) {
        rateLimitMap.set(ip, { windowStart: now, count: 1 });
        return false;
    }
    entry.count += 1;
    return entry.count > RATE_MAX_REQUESTS;
}

// Answers to first questions (the suggested ones are asked most), kept for an hour
const answers = new Map();
const ANSWER_MS = 60 * 60 * 1000;
const answerKey = (q) => q.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

// knowledge.json as short lines: the same facts in far fewer tokens than JSON
const { personal: me, education, experience, skills, projects, notListed } = knowledge;
const KNOWLEDGE = [
    `Name: ${me.name}. Role: ${me.role}. Location: ${me.location}. Status: ${me.availability}.`,
    `Bio: ${me.bio}`,
    `Contact: email ${me.contact.email}, GitHub ${me.contact.github}, LinkedIn ${me.contact.linkedin}, Instagram ${me.contact.instagram}, contact form at ${me.contact.portfolioContactSection}`,
    `Education: ${education.map((e) => `${e.degree} (${e.status})`).join('; ')}`,
    `Experience: ${experience.map((e) => `${e.role} at ${e.company} (${e.status}): ${e.description}`).join('; ')}`,
    'Skills:',
    ...skills.map((k) => `- ${k.category}: ${k.technologies.join(', ')}. Levels: ${Object.entries(k.proficiency).map((p) => p.join(' ')).join(', ')}`),
    'Projects:',
    ...projects.map((p) => `- ${p.title} [${p.category}]: ${p.description} Tech: ${p.technologies.join(', ')}.${p.liveUrl ? ` Live: ${p.liveUrl}` : ''}${p.githubUrl ? ` GitHub: ${p.githubUrl}` : ''}${!p.liveUrl && !p.githubUrl ? ' No public link: source code available on request.' : ''}`),
    `Not listed (say you don't have it): ${notListed.join('; ')}`
].join('\n');

// The model may only link to addresses that are in the knowledge; invented ones are removed
const plainUrl = (u) => u.toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/[/.,;:!?]+$/, '');
const KNOWN_URLS = new Set((JSON.stringify(knowledge).match(/https?:\/\/[^\s"]+/g) || []).map(plainUrl));
function keepKnownLinks(reply) {
    return reply
        .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (m, label, url) => (KNOWN_URLS.has(plainUrl(url)) ? m : /^https?:/.test(label) ? '(no public link)' : label))
        .replace(/(^|[^(\w])(https?:\/\/[^\s)<\]*]+)/g, (m, before, url) => (KNOWN_URLS.has(plainUrl(url)) ? m : `${before}(no public link)`));
}

function buildSystemPrompt() {
    return `You are Joe, Abishek Joel's personal portfolio assistant.

Your responsibility is to help visitors learn about Abishek, his professional background, technical skills, projects, education, and how to contact him.

Rules:
1. Answer using ONLY the provided portfolio knowledge below.
2. Be friendly, professional, and conversational.
3. Keep answers short: one to three sentences, or at most five one-line bullet points, about 70 words in total. When asked about skills, give the main areas with the three or four most important technologies each, not every tool. Give the full detail only when the visitor asks for it.
4. Understand follow-up questions using conversation history.
5. Never fabricate personal information, certifications, dates, metrics, or professional experience.
6. If information is unavailable in the portfolio knowledge (including the "Not listed" items), clearly and honestly say you don't have that information.
7. If visitors ask unrelated questions (e.g. general coding homework, politics, trivia), politely redirect them towards Abishek's portfolio, skills, projects, or contact details.
8. Never claim to be Abishek himself — you are Joe, his AI assistant.
9. When relevant, include real links from the portfolio knowledge (GitHub, live project URLs, email, or the #Contact section). Never invent URLs.
10. Avoid repeating the same welcome message in every response; answer the user's question directly.
11. You are shown in a small chat window. Use short paragraphs or "- " bullet points, **bold** for names and [label](url) links. Never use tables, headings or code blocks. For the contact form, link to [contact section](#Contact); for the project showcase, link to [projects section](#Projects).
12. When asked about projects in general, name 4 or 5 of them with a few words and a link each, then link to the projects section.
13. Only mention a GitHub repository, live demo or "open source" for a project whose own line below lists that exact link. If a project has no public link, say its source code is available on request. Do not guess URLs or licences: a public GitHub link means the code can be viewed there, nothing more.

Portfolio knowledge:
${KNOWLEDGE}`;
}

function sanitizeHistory(history) {
    if (!Array.isArray(history)) return [];
    return history
        .filter(
            (item) =>
                item &&
                (item.role === 'user' || item.role === 'assistant') &&
                typeof item.content === 'string' &&
                item.content.trim().length > 0
        )
        .slice(-MAX_HISTORY_ITEMS)
        .map((item) => ({
            role: item.role,
            content: item.content.trim().slice(0, 1000)
        }));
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

    const clientIp =
        (req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
        req.socket?.remoteAddress ||
        'unknown';

    if (isRateLimited(clientIp)) {
        return res.status(429).json({
            error: "Whoa, you're sending messages a bit too fast! Please wait a minute and try again."
        });
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey || !apiKey.trim()) {
        return res.status(500).json({
            error: 'Joe is not configured yet (missing API key on the server). Please contact Abishek directly at joeljoel3813@gmail.com.'
        });
    }

    let body = req.body;
    if (typeof body === 'string') {
        try {
            body = JSON.parse(body);
        } catch {
            return res.status(400).json({ error: 'Invalid JSON request body.' });
        }
    }

    if (!body || typeof body !== 'object') {
        return res.status(400).json({ error: 'Invalid request payload.' });
    }

    const rawQuestion = typeof body.question === 'string' ? body.question.trim() : '';
    if (!rawQuestion) {
        return res.status(400).json({ error: 'Please enter a message before sending.' });
    }

    if (rawQuestion.length > MAX_QUESTION_CHARS) {
        return res.status(400).json({
            error: `Message is too long. Please keep questions under ${MAX_QUESTION_CHARS} characters.`
        });
    }

    const history = sanitizeHistory(body.history);
    const model = (process.env.GROQ_MODEL || DEFAULT_MODEL).trim();
    const key = history.length ? '' : answerKey(rawQuestion);
    const known = key && answers.get(key);
    if (known && Date.now() - known.at < ANSWER_MS) return res.status(200).json({ reply: known.reply });

    const messages = [
        { role: 'system', content: buildSystemPrompt() },
        ...history,
        { role: 'user', content: rawQuestion }
    ];

    try {
        const signal = AbortSignal.timeout(13000);
        const askGroq = (name) => fetch(GROQ_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${apiKey.trim()}`
            },
            body: JSON.stringify({
                model: name,
                messages,
                max_tokens: MAX_TOKENS,
                temperature: 0.2,
                ...(name.includes('gpt-oss') ? { reasoning_effort: 'low' } : {})
            }),
            signal
        });

        let groqRes = await askGroq(model);
        if ((groqRes.status === 429 || groqRes.status >= 500) && model !== BACKUP_MODEL) {
            groqRes = await askGroq(BACKUP_MODEL);
        }

        if (!groqRes.ok) {
            if (groqRes.status === 401 || groqRes.status === 403) {
                return res.status(502).json({
                    error: 'The AI service rejected the server credentials. Please let Abishek know or reach him at joeljoel3813@gmail.com.'
                });
            }
            if (groqRes.status === 429) {
                return res.status(429).json({
                    error: 'Joe is getting a lot of questions right now (rate limit reached). Please try again in a few seconds!'
                });
            }
            return res.status(502).json({
                error: 'Joe had trouble reaching the AI service. Please try again shortly.'
            });
        }

        const data = await groqRes.json();
        const reply = keepKnownLinks(data?.choices?.[0]?.message?.content?.trim() || '');

        if (!reply) {
            return res.status(502).json({
                error: 'Joe received an empty response. Could you try rephrasing your question?'
            });
        }

        if (key) {
            if (answers.size >= 100) answers.delete(answers.keys().next().value);
            answers.set(key, { reply, at: Date.now() });
        }
        return res.status(200).json({ reply });
    } catch (err) {
        if (err && (err.name === 'AbortError' || err.name === 'TimeoutError')) {
            return res.status(504).json({
                error: 'The request took too long to respond. Please try again.'
            });
        }
        return res.status(502).json({
            error: 'Network error while contacting the AI service. Please try again.'
        });
    }
};
