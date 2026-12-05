import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageCircle, X, Send } from 'lucide-react';
import { API_URL } from '../config';

const STORAGE_KEY = 'sheetwa_chat';
const GREETING = { role: 'assistant', content: 'Hi! I am the SheetWA assistant. Ask me about plans, setting up the extension, sending bulk messages or login problems.' };
const SUGGESTIONS = ['How do I get started?', 'What do the plans cost?', 'Why are my messages not sending?'];

// The AI sometimes answers in Markdown; show it as plain readable text
const tidy = (text) => text
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/^\s*[*-]\s+/gm, '• ')
    .replace(/^#+\s*/gm, '');

const loadHistory = () => {
    try {
        const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY));
        return Array.isArray(saved) && saved.length ? saved : [GREETING];
    } catch {
        return [GREETING];
    }
};

const ChatWidget = () => {
    const { pathname } = useLocation();
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState(loadHistory);
    const [input, setInput] = useState('');
    const [sending, setSending] = useState(false);
    const listRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-30)));
        if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
    }, [messages, open]);

    useEffect(() => {
        if (open) inputRef.current?.focus();
    }, [open]);

    // Not shown in the admin panel
    if (pathname.startsWith('/admin')) return null;

    const send = async (text) => {
        const question = text.trim().slice(0, 1000);
        if (!question || sending) return;

        const next = [...messages, { role: 'user', content: question }];
        setMessages(next);
        setInput('');
        setSending(true);

        try {
            const res = await fetch(`${API_URL}/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                // The greeting is local only; send the real conversation
                body: JSON.stringify({ messages: next.filter((m) => m.content !== GREETING.content).slice(-10) }),
            });
            const data = await res.json().catch(() => ({}));
            const reply = res.ok ? data.reply : data.message;
            setMessages((m) => [...m, { role: 'assistant', content: reply || 'Sorry, something went wrong. Please try again.' }]);
        } catch {
            setMessages((m) => [...m, { role: 'assistant', content: 'I could not reach the server. Please check your connection and try again. (The server may take up to 30 seconds to wake up.)' }]);
        } finally {
            setSending(false);
        }
    };

    const onSubmit = (e) => {
        e.preventDefault();
        send(input);
    };

    const clear = () => setMessages([GREETING]);

    return (
        <div style={{ position: 'fixed', right: 20, bottom: 20, zIndex: 1000, fontFamily: 'inherit' }}>
            {open && (
                <div
                    role="dialog"
                    aria-label="SheetWA assistant"
                    style={{
                        width: 'min(360px, calc(100vw - 40px))', height: 'min(520px, calc(100vh - 110px))',
                        background: '#fff', borderRadius: 16, boxShadow: '0 12px 40px rgba(15,23,42,0.18)',
                        display: 'flex', flexDirection: 'column', overflow: 'hidden', marginBottom: 12,
                        border: '1px solid #E2E8F0',
                    }}
                >
                    <div style={{ background: 'var(--primary, #16a34a)', color: '#fff', padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div>
                            <div style={{ fontWeight: 600 }}>SheetWA Assistant</div>
                            <div style={{ fontSize: 12, opacity: 0.85 }}>Usually replies in a few seconds</div>
                        </div>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                            <button type="button" onClick={clear} style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: 12, cursor: 'pointer', opacity: 0.85 }}>
                                Clear
                            </button>
                            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex' }}>
                                <X size={20} />
                            </button>
                        </div>
                    </div>

                    <div ref={listRef} aria-live="polite" style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 10, background: '#F8FAFC' }}>
                        {messages.map((m, i) => (
                            <div
                                key={i}
                                style={{
                                    alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                                    maxWidth: '85%', padding: '8px 12px', borderRadius: 12, fontSize: 14, lineHeight: 1.45,
                                    whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                                    background: m.role === 'user' ? 'var(--primary, #16a34a)' : '#fff',
                                    color: m.role === 'user' ? '#fff' : '#0F172A',
                                    border: m.role === 'user' ? 'none' : '1px solid #E2E8F0',
                                }}
                            >
                                {m.role === 'assistant' ? tidy(m.content) : m.content}
                            </div>
                        ))}

                        {messages.length === 1 && !sending && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-start' }}>
                                {SUGGESTIONS.map((s) => (
                                    <button
                                        key={s}
                                        type="button"
                                        onClick={() => send(s)}
                                        style={{ fontSize: 13, padding: '6px 10px', borderRadius: 999, border: '1px solid var(--primary, #16a34a)', color: 'var(--primary, #16a34a)', background: '#fff', cursor: 'pointer' }}
                                    >
                                        {s}
                                    </button>
                                ))}
                            </div>
                        )}

                        {sending && (
                            <div style={{ alignSelf: 'flex-start', fontSize: 13, color: '#64748B', padding: '4px 2px' }}>Typing…</div>
                        )}
                    </div>

                    <form onSubmit={onSubmit} style={{ display: 'flex', gap: 8, padding: 12, borderTop: '1px solid #E2E8F0', background: '#fff' }}>
                        <input
                            ref={inputRef}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            maxLength={1000}
                            placeholder="Type your question…"
                            aria-label="Your question"
                            style={{ flex: 1, border: '1px solid #CBD5E1', borderRadius: 10, padding: '8px 12px', fontSize: 14, outline: 'none' }}
                        />
                        <button
                            type="submit"
                            disabled={sending || !input.trim()}
                            aria-label="Send"
                            style={{ background: 'var(--primary, #16a34a)', color: '#fff', border: 'none', borderRadius: 10, width: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', opacity: sending || !input.trim() ? 0.5 : 1 }}
                        >
                            <Send size={18} />
                        </button>
                    </form>
                </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                    type="button"
                    onClick={() => setOpen((o) => !o)}
                    aria-label={open ? 'Close chat' : 'Open chat'}
                    style={{
                        width: 56, height: 56, borderRadius: '50%', border: 'none', cursor: 'pointer',
                        background: 'var(--primary, #16a34a)', color: '#fff',
                        boxShadow: '0 6px 20px rgba(15,23,42,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}
                >
                    {open ? <X size={24} /> : <MessageCircle size={26} />}
                </button>
            </div>
        </div>
    );
};

export default ChatWidget;
