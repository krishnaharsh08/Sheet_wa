const Joi = require('joi');
const asyncHandler = require('../utils/asyncHandler');
const { SYSTEM_PROMPT, faqAnswer } = require('../utils/chatKnowledge');

// Any OpenAI-compatible chat API works. Defaults to Google Gemini's free tier.
// Groq (also free): CHAT_API_URL=https://api.groq.com/openai/v1/chat/completions, CHAT_MODEL=llama-3.1-8b-instant
const DEFAULT_URL = 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions';
const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

const chatSchema = Joi.object({
    messages: Joi.array()
        .items(Joi.object({
            role: Joi.string().valid('user', 'assistant').required(),
            content: Joi.string().trim().min(1).max(1000).required(),
        }))
        .min(1)
        .max(20)
        .required(),
});

// @desc    Answer a question from the website help bot
// @route   POST /api/chat
// @access  Public (rate limited)
exports.chat = asyncHandler(async (req, res) => {
    const { error, value } = chatSchema.validate(req.body, { stripUnknown: true });
    if (error) return res.status(400).json({ message: 'Message must be 1-1000 characters' });

    // Only the last few turns are sent, to stay within the free quota
    const history = value.messages.slice(-10);
    const last = history[history.length - 1];
    if (last.role !== 'user') return res.status(400).json({ message: 'Last message must be from the user' });

    const apiKey = process.env.CHAT_API_KEY;
    if (!apiKey) return res.json({ reply: faqAnswer(last.content), source: 'faq' });

    try {
        const response = await fetch(process.env.CHAT_API_URL || DEFAULT_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
            body: JSON.stringify({
                model: process.env.CHAT_MODEL || DEFAULT_MODEL,
                messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...history],
                max_tokens: 400,
                temperature: 0.3,
            }),
            signal: AbortSignal.timeout(20000),
        });

        if (!response.ok) {
            const body = await response.text();
            console.error(`Chat API ${response.status}:`, body.slice(0, 300));
            return res.json({ reply: faqAnswer(last.content), source: 'faq' });
        }

        const data = await response.json();
        const reply = data?.choices?.[0]?.message?.content?.trim();
        res.json({ reply: reply || faqAnswer(last.content), source: reply ? 'ai' : 'faq' });
    } catch (err) {
        console.error('Chat API failed:', err.message);
        res.json({ reply: faqAnswer(last.content), source: 'faq' });
    }
});
