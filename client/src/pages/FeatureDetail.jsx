import React from 'react';
import { useParams, Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const featureData = {
    'google-sheets': {
        title: 'Send WhatsApp Message from Google Sheets',
        description: 'Use SheetWA to send WhatsApp messages directly from Google Sheets. SheetWA allows you to connect your Google Sheet data to your WhatsApp account and automate the messaging process, including personalization and real-time tracking.',
        bullets: ['No WhatsApp API Required', 'Easy to setup', 'No API']
    },
    'excel': {
        title: 'Send WhatsApp Message from Excel',
        description: 'Effortlessly send bulk WhatsApp messages directly from your Excel spreadsheets. SheetWA integrates with your local or cloud Excel files to streamline your communication workflow without manual data entry.',
        bullets: ['Native Excel Integration', 'Bulk Messaging Support', 'Zero Coding Required']
    },
    'csv': {
        title: 'Send WhatsApp Message from CSV',
        description: 'Import your contact lists via CSV and start sending personalized WhatsApp messages in minutes. Ideal for quick campaigns and one-off announcements using standard data exports from any CRM.',
        bullets: ['High Compatibility', 'Fast Data Import', 'Personalized Variables']
    },
    'chrome-extension': {
        title: 'WhatsApp Marketing via Chrome Extension',
        description: 'Our powerful Chrome Extension brings SheetWA features directly into your browser. Send messages, manage contacts, and track delivery without ever leaving your active tab.',
        bullets: ['Browser-Level Integration', 'One-Click Sending', 'Real-Time Notifications']
    },
    'edge-extension': {
        title: 'WhatsApp Marketing via Edge Extension',
        description: 'Experience the full power of SheetWA on Microsoft Edge. Our optimized extension ensures a seamless messaging experience with edge-exclusive performance enhancements.',
        bullets: ['Native Edge Support', 'Lightweight Performance', 'Sync Across Devices']
    },
    'wa-sender': {
        title: 'Advanced WA Sender for Teams',
        description: 'The ultimate tool for high-volume WhatsApp communication. Scale your reach with our dedicated sender module designed for reliability, speed, and deep analytics.',
        bullets: ['Team Collaboration', 'Advanced Analytics', 'High Reliability']
    }
};

const FeatureDetail = () => {
    const { featureId } = useParams();
    const data = featureData[featureId] || featureData['google-sheets'];
    const { user, isExtensionInstalled } = useAuth();

    return (
        <div style={{ backgroundColor: '#FFFFFF', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Header />

            <main style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
                {/* Background Grid Pattern (Subtle) */}
                <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundImage: 'radial-gradient(#E2E8F0 1px, transparent 1px)',
                    backgroundSize: '40px 40px',
                    opacity: 0.2,
                    zIndex: 0
                }}></div>

                <div style={{
                    maxWidth: '1000px',
                    margin: '0 auto',
                    padding: '120px 24px',
                    textAlign: 'center',
                    position: 'relative',
                    zIndex: 1
                }}>
                    <h1 style={{
                        fontSize: '4rem',
                        fontWeight: '800',
                        color: '#444B59',
                        lineHeight: '1.1',
                        marginBottom: '40px'
                    }}>
                        {data.title}
                    </h1>

                    <p style={{
                        fontSize: '20px',
                        color: '#64748B',
                        lineHeight: '1.8',
                        maxWidth: '800px',
                        margin: '0 auto 48px auto'
                    }}>
                        {data.description}
                    </p>

                    <Link 
                        to={user ? "/bulk-upload" : "/signup"} 
                        onClick={() => {
                            if (user && isExtensionInstalled) {
                                // Trigger the extension to open
                                window.postMessage({ type: 'SHEETWA_OPEN_EXTENSION' }, '*');
                            }
                        }}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '12px',
                            backgroundColor: '#3B82F6',
                            color: '#FFFFFF',
                            padding: '16px 40px',
                            borderRadius: '50px',
                            fontSize: '18px',
                            fontWeight: '700',
                            textDecoration: 'none',
                            transition: 'transform 0.2s',
                            boxShadow: '0 10px 15px -3px rgba(59, 130, 246, 0.3)'
                        }}
                    >
                        {user ? "Open Bulk Upload Now" : "Get Started For Free"} <ArrowRight size={24} />
                    </Link>

                    <div style={{
                        marginTop: '80px',
                        display: 'flex',
                        justifyContent: 'center',
                        gap: '32px',
                        flexWrap: 'wrap'
                    }}>
                        {data.bullets.map((bullet, index) => (
                            <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748B', fontSize: '16px', fontWeight: '500' }}>
                                <CheckCircle2 size={20} color="#3B82F6" />
                                <span>{bullet}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default FeatureDetail;
