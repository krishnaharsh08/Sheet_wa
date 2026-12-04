import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { MessageSquare, Plus, Copy, Trash2, CheckCircle, Send } from 'lucide-react';
import { waLink, openWhatsApp, buildNumber, isValidNumber } from '../utils/whatsapp';

const DEFAULT_TEMPLATES = [
    { id: 1, title: 'Welcome Message', text: 'Hi! Thank you for contacting us. How can we help you today?' },
    { id: 2, title: 'Pricing Inquiry', text: 'Our plans start from ₹399/month. You can find more details on our pricing page.' }
];
const STORAGE_KEY = 'sheetwa_quick_replies';

const loadTemplates = () => {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        if (Array.isArray(saved)) return saved;
    } catch { /* storage unavailable or corrupt: fall back to defaults */ }
    return DEFAULT_TEMPLATES;
};

const QuickReplyTool = () => {
    const [templates, setTemplates] = useState(loadTemplates);
    const [sendTo, setSendTo] = useState('');
    const [sendError, setSendError] = useState('');

    // Templates survive a page refresh
    useEffect(() => {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(templates)); } catch { /* storage unavailable */ }
    }, [templates]);

    const handleSendTemplate = (text) => {
        const number = sendTo.trim() ? buildNumber('91', sendTo) : '';
        if (number && !isValidNumber(number)) {
            setSendError('That number does not look valid. Leave it empty to choose the contact inside WhatsApp.');
            return;
        }
        setSendError('');
        openWhatsApp(waLink(number, text));
    };
    const [isAdding, setIsAdding] = useState(false);
    const [newTitle, setNewTitle] = useState('');
    const [newText, setNewText] = useState('');
    const [copiedId, setCopiedId] = useState(null);

    const handleAdd = () => {
        if (!newTitle || !newText) return;
        setTemplates([...templates, { id: Date.now(), title: newTitle, text: newText }]);
        setNewTitle('');
        setNewText('');
        setIsAdding(false);
    };

    const handleDelete = (id) => {
        setTemplates(templates.filter(t => t.id !== id));
    };

    const handleCopy = (text, id) => {
        navigator.clipboard.writeText(text);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    const cardStyle = {
        backgroundColor: '#FFFFFF',
        borderRadius: '20px',
        padding: '24px',
        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
        border: '1px solid #F1F5F9',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
    };

    return (
        <div style={{ backgroundColor: '#F8FAFC', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Header />

            <main style={{ flex: 1, padding: '80px 24px' }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '60px' }}>
                        <div>
                            <h1 style={{ fontSize: '3rem', fontWeight: '800', color: '#444B59', marginBottom: '16px' }}>
                                WhatsApp Quick Reply
                            </h1>
                            <p style={{ fontSize: '18px', color: '#64748B', lineHeight: '1.6', maxWidth: '600px' }}>
                                Manage your message templates and reply to customers in seconds. Copy your favorite responses with one click.
                            </p>
                        </div>
                        <button 
                            onClick={() => setIsAdding(true)}
                            style={{
                                backgroundColor: '#3B82F6',
                                color: '#FFFFFF',
                                padding: '14px 28px',
                                borderRadius: '12px',
                                fontSize: '15px',
                                fontWeight: '700',
                                border: 'none',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                boxShadow: '0 4px 6px -1px rgba(59, 130, 246, 0.2)'
                            }}
                        >
                            <Plus size={18} /> New Template
                        </button>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px', marginBottom: '32px' }}>
                        <label htmlFor="sendTo" style={{ fontWeight: '600', color: '#444B59' }}>Send to</label>
                        <input
                            id="sendTo"
                            placeholder="Mobile number (optional, India +91 assumed)"
                            value={sendTo}
                            onChange={(e) => setSendTo(e.target.value)}
                            style={{ padding: '12px', borderRadius: '8px', border: '1px solid #E2E8F0', outline: 'none', minWidth: '300px' }}
                        />
                        <span style={{ fontSize: '13px', color: '#94A3B8' }}>Press "Send on WhatsApp" on any template below.</span>
                        {sendError && <span role="alert" style={{ color: '#DC2626', fontSize: '14px', width: '100%' }}>{sendError}</span>}
                    </div>

                    {isAdding && (
                        <div style={{ ...cardStyle, marginBottom: '40px', border: '2px solid #3B82F6' }}>
                            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '700' }}>Add New Template</h3>
                            <input 
                                placeholder="Template Title (e.g., Support Greeting)"
                                value={newTitle}
                                onChange={e => setNewTitle(e.target.value)}
                                style={{ padding: '12px', borderRadius: '8px', border: '1px solid #E2E8F0', outline: 'none' }}
                            />
                            <textarea 
                                placeholder="Message content..."
                                value={newText}
                                onChange={e => setNewText(e.target.value)}
                                style={{ padding: '12px', borderRadius: '8px', border: '1px solid #E2E8F0', outline: 'none', height: '100px', resize: 'none' }}
                            />
                            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                                <button onClick={() => setIsAdding(false)} style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', fontWeight: '600' }}>Cancel</button>
                                <button onClick={handleAdd} style={{ backgroundColor: '#3B82F6', color: 'white', border: 'none', padding: '8px 20px', borderRadius: '8px', fontWeight: '700', cursor: 'pointer' }}>Save Template</button>
                            </div>
                        </div>
                    )}

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '24px' }}>
                        {templates.map((template) => (
                            <div key={template.id} style={cardStyle}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontWeight: '700', color: '#1E293B', fontSize: '16px' }}>{template.title}</span>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <button onClick={() => handleDelete(template.id)} style={{ color: '#EF4444', background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}><Trash2 size={16} /></button>
                                    </div>
                                </div>
                                <p style={{ margin: 0, color: '#64748B', fontSize: '14px', lineHeight: '1.6', backgroundColor: '#F8FAFC', padding: '16px', borderRadius: '12px', minHeight: '80px' }}>
                                    {template.text}
                                </p>
                                <button 
                                    onClick={() => handleCopy(template.text, template.id)}
                                    style={{
                                        width: '100%',
                                        marginTop: '8px',
                                        backgroundColor: copiedId === template.id ? '#10B981' : '#FFFFFF',
                                        color: copiedId === template.id ? '#FFFFFF' : '#3B82F6',
                                        border: `1px solid ${copiedId === template.id ? '#10B981' : '#E2E8F0'}`,
                                        padding: '12px',
                                        borderRadius: '10px',
                                        fontSize: '14px',
                                        fontWeight: '700',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '8px',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    {copiedId === template.id ? <><CheckCircle size={16} /> Copied!</> : <><Copy size={16} /> Copy Message</>}
                                </button>
                                <button
                                    onClick={() => handleSendTemplate(template.text)}
                                    style={{
                                        width: '100%',
                                        backgroundColor: '#25D366',
                                        color: '#FFFFFF',
                                        border: 'none',
                                        padding: '12px',
                                        borderRadius: '10px',
                                        fontSize: '14px',
                                        fontWeight: '700',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '8px'
                                    }}
                                >
                                    <Send size={16} /> Send on WhatsApp
                                </button>
                            </div>
                        ))}
                    </div>

                    {templates.length === 0 && !isAdding && (
                        <div style={{ textAlign: 'center', padding: '80px', color: '#94A3B8' }}>
                            <MessageSquare size={64} strokeWidth={1} style={{ marginBottom: '24px', opacity: 0.5 }} />
                            <h3>No templates found</h3>
                            <p>Create your first message template to get started.</p>
                        </div>
                    )}
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default QuickReplyTool;
