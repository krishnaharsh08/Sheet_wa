import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const toolData = {
    'privacy-extension': {
        subtitle: 'Protect your Privacy',
        title: 'Privacy Extension For WhatsApp Web',
        description: 'SheetWA Privacy Extension for WhatsApp Web is a free tool designed to protect your privacy by blurring chat messages, media, contact names, and even group chat messages. This WhatsApp blur extension helps you keep your screen private while using WhatsApp Web.',
        bullets: ['Reveal on hover', 'Blurs profile pictures', 'Blurs all message previews'],
        buttonText: 'Install For Free'
    },
    'contact-saver': {
        subtitle: 'Save & Export Contacts',
        title: 'Contact Saver for WhatsApp: Export to Excel, CSV & Google Sheets',
        description: 'SheetWA is the best contact saver for WhatsApp. It lets you easily extract and save contacts from chats and groups. Export all saved contacts to Excel, CSV, or Google Sheets in just a few clicks.',
        bullets: ['Save WhatsApp contacts easily', 'Export from groups and chats', 'Supports CSV and Excel formats'],
        buttonText: 'Try Now for Free'
    },
    'number-checker': {
        subtitle: 'WhatsApp Number Checker',
        title: 'Bulk WhatsApp Number Checker & Verifier Tool',
        description: 'SheetWA is the best WhatsApp number checker tool to verify bulk contacts online. Simply upload your Excel file, and it quickly checks which numbers are active on WhatsApp—then export the verified data to Excel or CSV.',
        bullets: ['WhatsApp Number Checker online', 'check thousands of contacts', 'Export results to Excel/CSV'],
        buttonText: 'Start Checking for Free'
    },
    'quick-reply': {
        subtitle: 'Fast Communication',
        title: 'WhatsApp Quick Reply & Message Templates',
        description: "Boost your productivity with SheetWA's Quick Reply tool. Create and manage message templates to respond to frequently asked questions in seconds. Streamline your customer support and sales conversations.",
        bullets: ['Create custom templates', 'Instant access with shortcuts', 'Works with WhatsApp Web'],
        buttonText: 'Enhance My Chat Now'
    }
};

const ToolDetail = () => {
    const { toolId } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const data = toolData[toolId];

    if (!data) return <div>Tool not found</div>;

    const handleAction = () => {
        if (!user) {
            navigate('/signup');
            return;
        }

        // Map toolId to its actual route
        const routes = {
            'contact-saver': '/tools/contact-saver',
            'quick-reply': '/tools/quick-reply',
            'privacy-extension': '/tools/privacy-extension',
            'number-checker': '/tools/number-checker' // Even if removed from menu, keep logic
        };

        navigate(routes[toolId] || '/bulk-upload');
    };

    return (
        <div style={{ backgroundColor: '#FFFFFF', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Header />

            <main style={{ flex: 1, padding: '120px 24px' }}>
                <div style={{ maxWidth: '1000px', margin: '0 auto', textAlign: 'center' }}>

                    {/* Blue Cursive Subtitle */}
                    <div style={{
                        fontFamily: "'Dancing Script', cursive",
                        fontSize: '32px',
                        color: '#3B82F6',
                        marginBottom: '20px'
                    }}>
                        {data.subtitle}
                    </div>

                    {/* Main Bold Title */}
                    <h1 style={{
                        fontSize: '3.5rem',
                        fontWeight: '800',
                        color: '#444B59',
                        marginBottom: '40px',
                        lineHeight: '1.2'
                    }}>
                        {data.title}
                    </h1>

                    {/* Description */}
                    <p style={{
                        fontSize: '20px',
                        color: '#64748B',
                        lineHeight: '1.6',
                        maxWidth: '850px',
                        margin: '0 auto 48px auto'
                    }}>
                        {data.description}
                    </p>

                    {/* Bullet Points */}
                    <div style={{
                        display: 'flex',
                        justifyContent: 'center',
                        gap: '32px',
                        marginBottom: '60px',
                        flexWrap: 'wrap'
                    }}>
                        {data.bullets.map((bullet, index) => (
                            <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748B', fontSize: '16px', fontWeight: '500' }}>
                                <CheckCircle2 size={18} color="#3B82F6" />
                                <span>{bullet}</span>
                            </div>
                        ))}
                    </div>

                    {/* Action Button */}
                    <button 
                        onClick={handleAction}
                        style={{
                            backgroundColor: '#3B82F6',
                            color: '#FFFFFF',
                            padding: '16px 48px',
                            borderRadius: '50px',
                            fontSize: '18px',
                            fontWeight: '700',
                            border: 'none',
                            cursor: 'pointer',
                            boxShadow: '0 10px 15px -3px rgba(59, 130, 246, 0.3)',
                            transition: 'transform 0.2s'
                        }} 
                        onMouseEnter={e => e.target.style.transform = 'scale(1.05)'} 
                        onMouseLeave={e => e.target.style.transform = 'scale(1)'}
                    >
                        {user ? "Open Tool Now" : data.buttonText}
                    </button>
                </div>
            </main>

            <Footer />

            {/* Inject Google Font for cursive text if not already there */}
            <style dangerouslySetInnerHTML={{
                __html: `
                @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600&display=swap');
            `}} />
        </div>
    );
};

export default ToolDetail;
