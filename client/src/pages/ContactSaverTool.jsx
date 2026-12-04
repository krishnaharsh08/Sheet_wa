import React, { useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { Save, Download, Copy, Trash2, UserPlus, Phone, MessageCircle, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../utils/api';
import { waLink, openWhatsApp } from '../utils/whatsapp';

const ContactSaverTool = () => {
    const [rawText, setRawText] = useState('');
    const [contacts, setContacts] = useState([]);
    const [isExtracting, setIsExtracting] = useState(false);
    const { user } = useAuth();
    const navigate = useNavigate();
    const [saving, setSaving] = useState(false);
    const [saveMessage, setSaveMessage] = useState(null);

    // Extracted numbers are digits only: the last 10 are the local number, anything before is the country code
    const splitNumber = (digits) => (digits.length > 10
        ? { countryCode: digits.slice(0, digits.length - 10), phone: digits.slice(-10) }
        : { countryCode: '91', phone: digits });

    const handleSaveToContacts = async () => {
        if (!user) {
            setSaveMessage({ ok: false, text: 'Please log in to save contacts.' });
            return;
        }
        setSaving(true);
        setSaveMessage(null);
        try {
            const payload = contacts.map((c) => ({ firstName: `Contact ${c.phone.slice(-4)}`, ...splitNumber(c.phone) }));
            const data = await apiFetch('/contacts/bulk', { method: 'POST', body: JSON.stringify({ contacts: payload }) });
            setSaveMessage({ ok: true, text: data?.message || 'Contacts saved.' });
        } catch (err) {
            setSaveMessage({ ok: false, text: err.message });
        } finally {
            setSaving(false);
        }
    };

    const handleExtract = () => {
        setIsExtracting(true);
        // More liberal regex for simpler number lists
        const simpleRegex = /\d{10,15}/g;
        
        const found = rawText.match(simpleRegex) || [];
        const unique = [...new Set(found)];
        
        setTimeout(() => {
            setContacts(unique.map(num => ({ phone: num, id: Math.random() })));
            setIsExtracting(false);
        }, 800);
    };

    const handleDownload = () => {
        const content = contacts.map(c => c.phone).join('\n');
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'extracted_contacts.txt';
        a.click();
    };

    const labelStyle = {
        fontSize: '18px',
        fontWeight: '700',
        color: '#444B59',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        marginBottom: '16px'
    };

    const inputStyle = {
        width: '100%',
        padding: '14px 20px',
        borderRadius: '10px',
        border: '1px solid #E2E8F0',
        fontSize: '16px',
        color: '#444B59',
        outline: 'none',
        backgroundColor: '#FFFFFF',
        transition: 'all 0.2s',
        fontFamily: 'inherit'
    };

    return (
        <div style={{ backgroundColor: '#F8FAFC', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Header />

            <main style={{ flex: 1, padding: '80px 24px' }}>
                <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                    
                    <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                        <h1 style={{ fontSize: '3.5rem', fontWeight: '800', color: '#444B59', marginBottom: '24px' }}>
                            WhatsApp Contact Saver
                        </h1>
                        <p style={{ fontSize: '18px', color: '#64748B', lineHeight: '1.6', maxWidth: '800px', margin: '0 auto' }}>
                            Paste any text containing phone numbers, and we'll extract them for you automatically. Save time and organize your leads instantly.
                        </p>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
                        {/* Input Section */}
                        <div style={{ backgroundColor: '#FFFFFF', padding: '40px', borderRadius: '24px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                            <label style={labelStyle}>
                                Paste Text Here <Copy size={20} color="#3B82F6" />
                            </label>
                            <textarea
                                placeholder="Paste text from chats, websites, or documents here..."
                                value={rawText}
                                onChange={(e) => setRawText(e.target.value)}
                                style={{
                                    ...inputStyle,
                                    height: '350px',
                                    resize: 'none',
                                    lineHeight: '1.6'
                                }}
                            />
                            <button 
                                onClick={handleExtract}
                                disabled={isExtracting || !rawText}
                                style={{
                                    width: '100%',
                                    marginTop: '24px',
                                    backgroundColor: (isExtracting || !rawText) ? '#94A3B8' : '#3B82F6',
                                    color: '#FFFFFF',
                                    padding: '16px',
                                    borderRadius: '12px',
                                    fontSize: '16px',
                                    fontWeight: '700',
                                    border: 'none',
                                    cursor: (isExtracting || !rawText) ? 'not-allowed' : 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '12px'
                                }}
                            >
                                {isExtracting ? 'Extracting...' : <><UserPlus size={20} /> Extract Contacts</>}
                            </button>
                        </div>

                        {/* Extracted Section */}
                        <div style={{ backgroundColor: '#FFFFFF', padding: '40px', borderRadius: '24px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                <label style={{ ...labelStyle, marginBottom: 0 }}>
                                    Extracted <span style={{ fontSize: '14px', fontWeight: '500', color: '#94A3B8' }}>({contacts.length})</span>
                                </label>
                                {contacts.length > 0 && (
                                    <button 
                                        onClick={() => setContacts([])}
                                        style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', fontWeight: '600' }}
                                    >
                                        <Trash2 size={14} /> Clear
                                    </button>
                                )}
                            </div>
                            
                            <div style={{ flex: 1, overflowY: 'auto', maxHeight: '400px', border: '1px solid #F1F5F9', borderRadius: '12px' }}>
                                {contacts.length > 0 ? (
                                    <div style={{ padding: '8px' }}>
                                        {contacts.map((c) => (
                                            <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', borderBottom: '1px solid #F8FAFC', color: '#334155', fontSize: '15px' }}>
                                                <div style={{ backgroundColor: '#F0F9FF', padding: '8px', borderRadius: '8px', color: '#3B82F6' }}>
                                                    <Phone size={16} />
                                                </div>
                                                <span style={{ flex: 1 }}>{c.phone}</span>
                                                <button
                                                    onClick={() => openWhatsApp(waLink(c.phone))}
                                                    title="Open chat in WhatsApp"
                                                    style={{ background: 'none', border: 'none', color: '#10B981', cursor: 'pointer', display: 'flex' }}
                                                >
                                                    <MessageCircle size={18} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#94A3B8', gap: '12px', padding: '40px' }}>
                                        <Save size={40} strokeWidth={1} />
                                        <p style={{ textAlign: 'center' }}>No contacts extracted yet. Paste text on the left to begin.</p>
                                    </div>
                                )}
                            </div>

                            {saveMessage && (
                                <p role="status" style={{ marginTop: '16px', fontSize: '14px', color: saveMessage.ok ? '#166534' : '#DC2626', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    {saveMessage.ok && <CheckCircle size={16} />} {saveMessage.text}
                                    {saveMessage.ok && (
                                        <button onClick={() => navigate('/contacts')} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#2563EB', fontWeight: '600', cursor: 'pointer' }}>View contacts</button>
                                    )}
                                </p>
                            )}

                            {contacts.length > 0 && (
                                <button
                                    onClick={handleSaveToContacts}
                                    disabled={saving}
                                    style={{
                                        marginTop: '24px',
                                        backgroundColor: saving ? '#94A3B8' : '#3B82F6',
                                        color: '#FFFFFF',
                                        padding: '16px',
                                        borderRadius: '12px',
                                        fontSize: '16px',
                                        fontWeight: '700',
                                        border: 'none',
                                        cursor: saving ? 'not-allowed' : 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '12px'
                                    }}
                                >
                                    <Save size={20} /> {saving ? 'Saving...' : 'Save to My Contacts'}
                                </button>
                            )}

                            {contacts.length > 0 && (
                                <button 
                                    onClick={handleDownload}
                                    style={{
                                        marginTop: '12px',
                                        backgroundColor: '#10B981',
                                        color: '#FFFFFF',
                                        padding: '16px',
                                        borderRadius: '12px',
                                        fontSize: '16px',
                                        fontWeight: '700',
                                        border: 'none',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '12px'
                                    }}
                                >
                                    <Download size={20} /> Download List (.txt)
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default ContactSaverTool;
