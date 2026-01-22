import React from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';

const BulkSenderTool = () => {
    return (
        <div style={{ backgroundColor: '#FFFFFF', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Header />

            <main style={{ flex: 1, padding: '80px 24px' }}>
                <div style={{ maxWidth: '1000px', margin: '0 auto', textAlign: 'center' }}>
                    {/* Hero Illustration Wrapper */}
                    <div style={{
                        backgroundColor: '#2D4A6B',
                        borderRadius: '32px',
                        padding: '60px',
                        marginBottom: '60px',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center'
                    }}>
                        <img
                            src="/whatsapp_bulk_sender_illustration_1768903958634.png"
                            alt="WhatsApp Bulk Sender Illustration"
                            style={{ maxWidth: '100%', height: 'auto', borderRadius: '16px' }}
                        />
                    </div>

                    <h1 style={{
                        fontSize: '3.5rem',
                        fontWeight: '800',
                        color: '#444B59',
                        marginBottom: '40px',
                        lineHeight: '1.2'
                    }}>
                        WhatsApp bulk message sender
                    </h1>

                    <div style={{
                        maxWidth: '850px',
                        margin: '0 auto',
                        color: '#444B59',
                        fontSize: '20px',
                        lineHeight: '1.6',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '24px'
                    }}>
                        <p>
                            SheetWA’s WhatsApp Bulk Message Sender helps you send personalized messages to thousands of contacts at once—even if they’re not saved in your phonebook.
                        </p>
                        <p>
                            It works with WhatsApp and WhatsApp Business on your mobile phone and laptop, and is 100% safe and free to use. 💯 🆓
                        </p>
                    </div>

                    <div style={{ marginTop: '60px' }}>
                        <button style={{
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
                        }} onMouseEnter={e => e.target.style.transform = 'scale(1.05)'} onMouseLeave={e => e.target.style.transform = 'scale(1)'}>
                            Try Bulk Sender Now
                        </button>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default BulkSenderTool;
