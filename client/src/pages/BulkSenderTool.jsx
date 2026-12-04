import React, { useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useLocation } from 'react-router-dom';
import { Users, MessageSquare, Send, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { waLink, openWhatsApp } from '../utils/whatsapp';

const BulkSenderTool = () => {
    const { user, isExtensionInstalled } = useAuth();
    const location = useLocation();
    const [recipients, setRecipients] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [delaySeconds, setDelaySeconds] = useState(15);
    const [opened, setOpened] = useState([]);

    React.useEffect(() => {
        if (location.state && location.state.recipients) {
            setRecipients(location.state.recipients.join('\n'));
        }
    }, [location]);

    // One number per line; keep digits only, like the extension does
    const numbers = recipients.split(/\r?\n/).map(r => r.replace(/\D/g, '')).filter(r => r.length >= 8 && r.length <= 15);

    const handleStart = async () => {
        if (!user) {
            setResult({ success: false, message: 'Please log in to use the Bulk Sender.' });
            return;
        }
        if (numbers.length === 0) {
            setResult({ success: false, message: 'Enter at least one valid number with its country code, one per line.' });
            return;
        }
        if (!message.trim()) {
            setResult({ success: false, message: 'Please enter a message.' });
            return;
        }
        if (!isExtensionInstalled) {
            setResult({ success: false, message: 'The SheetWA extension was not detected. Install and enable it in Chrome, refresh this page, or use manual sending below.' });
            return;
        }

        setLoading(true);
        setResult(null);

        // Hand the campaign to the extension (content script relays it) and wait for its answer
        const outcome = await new Promise((resolve) => {
            const onMessage = (event) => {
                if (event.source !== window || event.data?.type !== 'SHEETWA_BULK_RESULT') return;
                clearTimeout(timer);
                window.removeEventListener('message', onMessage);
                resolve(event.data);
            };
            const timer = setTimeout(() => {
                window.removeEventListener('message', onMessage);
                resolve({ ok: false, error: 'The extension did not respond. Reload it at chrome://extensions, then refresh this page.' });
            }, 5000);
            window.addEventListener('message', onMessage);
            window.postMessage({ type: 'SHEETWA_START_BULK', recipients: numbers, message, options: { delaySeconds } }, window.location.origin);
        });

        setLoading(false);
        if (outcome.ok) {
            setResult({ success: true, message: `Started sending to ${outcome.total} number(s) in a new WhatsApp Web tab. Log in to WhatsApp Web there if asked, and keep that tab open until it finishes. You can stop it from the extension popup.` });
        } else {
            setResult({ success: false, message: outcome.error || 'Could not start sending.' });
        }
    };

    const openChat = (number) => {
        openWhatsApp(waLink(number, message.trim()));
        setOpened((o) => (o.includes(number) ? o : [...o, number]));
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
                <div style={{ maxWidth: '900px', margin: '0 auto' }}>

                    {/* Header Section */}
                    <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                        <h1 style={{
                            fontSize: '3.5rem',
                            fontWeight: '800',
                            color: '#444B59',
                            marginBottom: '24px'
                        }}>
                            WhatsApp Bulk Message Sender
                        </h1>
                        <p style={{
                            fontSize: '18px',
                            color: '#64748B',
                            lineHeight: '1.6',
                            maxWidth: '800px',
                            margin: '0 auto'
                        }}>
                            Send personalized messages to multiple contacts simultaneously. List the numbers, type your message and press Start. The SheetWA extension opens WhatsApp Web and sends them one by one.
                        </p>
                    </div>

                    {/* Form Section */}
                    <div style={{ backgroundColor: '#FFFFFF', padding: '48px', borderRadius: '24px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                        
                        {result && (
                            <div style={{
                                padding: '20px',
                                borderRadius: '12px',
                                marginBottom: '40px',
                                backgroundColor: result.success ? '#DCFCE7' : '#FEE2E2',
                                color: result.success ? '#166534' : '#991B1B',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px'
                            }}>
                                {result.success ? <CheckCircle size={24} /> : <AlertCircle size={24} />}
                                <div>
                                    <h4 style={{ fontWeight: '700', margin: 0 }}>{result.success ? 'Success!' : 'Error'}</h4>
                                    <p style={{ margin: '4px 0 0 0', fontSize: '15px' }}>
                                        {result.message}
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Recipients Input */}
                        <div style={{ marginBottom: '40px' }}>
                            <label style={labelStyle}>
                                Recipients (One number per line) <Users size={20} color="#3B82F6" />
                            </label>
                            <textarea
                                placeholder="919876543210&#10;919876543211"
                                value={recipients}
                                onChange={(e) => setRecipients(e.target.value)}
                                style={{
                                    ...inputStyle,
                                    height: '180px',
                                    resize: 'none',
                                    lineHeight: '1.6',
                                    padding: '20px'
                                }}
                                onFocus={e => e.target.style.borderColor = '#3B82F6'}
                                onBlur={e => e.target.style.borderColor = '#E2E8F0'}
                            />
                            <p style={{ fontSize: '13px', color: '#94A3B8', marginTop: '8px' }}>
                                Numbers should include country code without "+" or spaces (e.g., 919876543210).
                            </p>
                        </div>

                        {/* Message Template Input */}
                        <div style={{ marginBottom: '40px' }}>
                            <label style={labelStyle}>
                                Message Template <MessageSquare size={20} color="#8B5CF6" />
                            </label>
                            <textarea
                                placeholder="Enter your message here..."
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                style={{
                                    ...inputStyle,
                                    height: '220px',
                                    resize: 'none',
                                    lineHeight: '1.6',
                                    padding: '24px'
                                }}
                                onFocus={e => e.target.style.borderColor = '#3B82F6'}
                                onBlur={e => e.target.style.borderColor = '#E2E8F0'}
                            />
                        </div>

                        <div style={{ marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '12px', justifyContent: 'center', color: '#64748B', fontSize: '15px' }}>
                            <label htmlFor="delay">Wait between messages</label>
                            <input id="delay" type="number" min="5" max="300" value={delaySeconds}
                                onChange={(e) => setDelaySeconds(Math.max(5, Number(e.target.value) || 5))}
                                style={{ ...inputStyle, width: '90px', padding: '8px 12px', textAlign: 'center' }} />
                            seconds (minimum 5, a safer gap avoids bans)
                        </div>

                        {/* Action Button */}
                        <div style={{ display: 'flex', justifyContent: 'center' }}>
                            <button 
                                onClick={handleStart}
                                disabled={loading}
                                style={{
                                    backgroundColor: loading ? '#94A3B8' : '#3B82F6',
                                    color: '#FFFFFF',
                                    padding: '16px 48px',
                                    borderRadius: '50px',
                                    fontSize: '18px',
                                    fontWeight: '700',
                                    border: 'none',
                                    cursor: loading ? 'not-allowed' : 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    boxShadow: '0 10px 15px -3px rgba(59, 130, 246, 0.3)',
                                    transition: 'transform 0.2s'
                                }} 
                                onMouseEnter={e => !loading && (e.target.style.transform = 'scale(1.05)')} 
                                onMouseLeave={e => !loading && (e.target.style.transform = 'scale(1)')}
                            >
                                {loading ? 'Starting...' : <><Send size={22} /> Start Sending</>}
                            </button>
                        </div>

                        {numbers.length > 0 && (
                            <div style={{ marginTop: '48px', borderTop: '1px solid #E2E8F0', paddingTop: '32px' }}>
                                <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#444B59', marginBottom: '8px' }}>Or send manually (no extension needed)</h3>
                                <p style={{ fontSize: '14px', color: '#64748B', marginBottom: '16px' }}>
                                    Each button opens that chat in WhatsApp with your message filled in. Press send there.
                                </p>
                                <div style={{ maxHeight: '320px', overflowY: 'auto', border: '1px solid #F1F5F9', borderRadius: '12px' }}>
                                    {numbers.slice(0, 100).map((n) => (
                                        <div key={n} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', borderBottom: '1px solid #F8FAFC' }}>
                                            <span style={{ color: '#334155' }}>+{n}</span>
                                            <button onClick={() => openChat(n)} style={{ backgroundColor: opened.includes(n) ? '#DCFCE7' : '#EFF6FF', color: opened.includes(n) ? '#166534' : '#2563EB', border: 'none', borderRadius: '8px', padding: '6px 14px', fontWeight: '600', cursor: 'pointer' }}>
                                                {opened.includes(n) ? 'Opened ✓' : 'Open chat'}
                                            </button>
                                        </div>
                                    ))}
                                </div>
                                {numbers.length > 100 && <p style={{ fontSize: '13px', color: '#94A3B8', marginTop: '8px' }}>Showing the first 100 of {numbers.length}.</p>}
                            </div>
                        )}
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default BulkSenderTool;

