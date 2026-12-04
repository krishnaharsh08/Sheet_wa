import React, { useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { Phone, MessageSquare, Send, ChevronDown } from 'lucide-react';
import { buildNumber, isValidNumber, waLink, openWhatsApp } from '../utils/whatsapp';

const countryCodes = [
    { code: '91', name: 'India (+91)' },
    { code: '1', name: 'USA/Canada (+1)' },
    { code: '44', name: 'UK (+44)' },
    { code: '61', name: 'Australia (+61)' },
    { code: '971', name: 'UAE (+971)' },
    { code: '65', name: 'Singapore (+65)' },
    { code: '49', name: 'Germany (+49)' },
    { code: '33', name: 'France (+33)' },
    { code: '81', name: 'Japan (+81)' },
    { code: '86', name: 'China (+86)' },
];

const DirectMessageTool = () => {
    const [phoneNumber, setPhoneNumber] = useState('');
    const [countryCode, setCountryCode] = useState('91');
    const [message, setMessage] = useState(
        `Hi, I hope you're having a great week! 👋

I'm interested in your services. Let me know when we can connect.

Best regards,`
    );

    const [error, setError] = useState('');

    const handleSend = () => {
        const fullNumber = buildNumber(countryCode, phoneNumber);
        if (!isValidNumber(fullNumber)) {
            setError('Enter a valid mobile number (digits only, without the country code).');
            return;
        }
        setError('');
        openWhatsApp(waLink(fullNumber, message));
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
        transition: 'all 0.2s'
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
                            Send WhatsApp Message Without Saving Number
                        </h1>
                        <p style={{
                            fontSize: '18px',
                            color: '#64748B',
                            lineHeight: '1.6',
                            maxWidth: '800px',
                            margin: '0 auto'
                        }}>
                            Send WhatsApp messages without saving numbers using SheetWA. Just follow 3 simple steps: 1) Enter the WhatsApp number, 2) Type your message, 3) Click Send. SheetWA makes it easy to send direct messages on WhatsApp without saving contacts, saving you time and effort.
                        </p>
                    </div>

                    {/* Form Section */}
                    <div style={{ backgroundColor: '#FFFFFF', padding: '48px', borderRadius: '24px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>

                        {/* Phone Number Input */}
                        <div style={{ marginBottom: '40px' }}>
                            <label style={labelStyle}>
                                Phone number <Phone size={20} color="#E91E63" />
                            </label>
                            <div style={{ display: 'flex', gap: '20px' }}>
                                <div style={{ position: 'relative', width: '250px' }}>
                                    <select 
                                        value={countryCode}
                                        onChange={(e) => setCountryCode(e.target.value)}
                                        style={{ ...inputStyle, appearance: 'none', cursor: 'pointer', paddingRight: '40px' }}
                                    >
                                        {countryCodes.map(c => (
                                            <option key={c.code} value={c.code}>{c.name}</option>
                                        ))}
                                    </select>
                                    <ChevronDown size={18} color="#94A3B8" style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                                </div>
                                <input
                                    type="text"
                                    placeholder="Enter mobile number"
                                    value={phoneNumber}
                                    onChange={(e) => setPhoneNumber(e.target.value)}
                                    style={inputStyle}
                                    onFocus={e => e.target.style.borderColor = '#3B82F6'}
                                    onBlur={e => e.target.style.borderColor = '#E2E8F0'}
                                />
                            </div>
                        </div>

                        {/* Message Template Input */}
                        <div style={{ marginBottom: '40px' }}>
                            <label style={labelStyle}>
                                Message Template <MessageSquare size={20} color="#8B5CF6" />
                            </label>
                            <textarea
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                style={{
                                    ...inputStyle,
                                    height: '250px',
                                    resize: 'none',
                                    lineHeight: '1.6',
                                    padding: '24px'
                                }}
                                onFocus={e => e.target.style.borderColor = '#3B82F6'}
                                onBlur={e => e.target.style.borderColor = '#E2E8F0'}
                            />
                        </div>

                        {error && (
                            <p role="alert" style={{ color: '#DC2626', textAlign: 'center', marginBottom: '20px', fontSize: '15px' }}>{error}</p>
                        )}

                        {/* Action Button */}
                        <div style={{ display: 'flex', justifyContent: 'center' }}>
                            <button 
                                onClick={handleSend}
                                style={{
                                    backgroundColor: '#3B82F6',
                                    color: '#FFFFFF',
                                    padding: '16px 40px',
                                    borderRadius: '50px',
                                    fontSize: '18px',
                                    fontWeight: '700',
                                    border: 'none',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    boxShadow: '0 10px 15px -3px rgba(59, 130, 246, 0.3)',
                                    transition: 'transform 0.2s'
                                }} 
                                onMouseEnter={e => e.target.style.transform = 'scale(1.05)'} 
                                onMouseLeave={e => e.target.style.transform = 'scale(1)'}
                            >
                                <Send size={22} /> Send on WhatsApp
                            </button>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default DirectMessageTool;

