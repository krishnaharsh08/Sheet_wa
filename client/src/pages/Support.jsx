import React from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { MessageCircle, Mail, BookOpen, ExternalLink, HelpCircle, ShieldCheck } from 'lucide-react';

const Support = () => {
    const cardStyle = {
        backgroundColor: '#FFFFFF',
        borderRadius: '24px',
        padding: '32px',
        border: '1px solid #F1F5F9',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
        transition: 'all 0.3s ease',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        cursor: 'pointer'
    };

    const iconWrapperStyle = (color) => ({
        width: '56px',
        height: '56px',
        borderRadius: '16px',
        backgroundColor: `${color}10`,
        color: color,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '8px'
    });

    const buttonStyle = (color) => ({
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        padding: '12px 24px',
        borderRadius: '12px',
        backgroundColor: color,
        color: '#FFFFFF',
        fontWeight: '700',
        fontSize: '15px',
        textDecoration: 'none',
        transition: 'opacity 0.2s',
        marginTop: 'auto'
    });

    return (
        <div style={{ backgroundColor: '#F8FAFC', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Header />

            <div style={{ display: 'flex', flex: 1 }}>
                <Sidebar />

                <main style={{ flex: 1 }}>
                    {/* Hero Section */}
                    <div style={{ 
                        background: 'linear-gradient(135deg, #1E293B 0%, #334155 100%)',
                        padding: '80px 60px',
                        color: '#FFFFFF',
                        textAlign: 'center',
                        position: 'relative',
                        overflow: 'hidden'
                    }}>
                        <div style={{
                            position: 'absolute',
                            top: '-50%',
                            left: '-10%',
                            width: '40%',
                            height: '200%',
                            background: 'radial-gradient(circle, rgba(59, 130, 246, 0.1) 0%, transparent 70%)',
                            pointerEvents: 'none'
                        }} />
                        
                        <div style={{ position: 'relative', zIndex: 1, maxWidth: '800px', margin: '0 auto' }}>
                            <h1 style={{ fontSize: '3.5rem', fontWeight: '900', marginBottom: '20px', letterSpacing: '-0.02em' }}>
                                How can we <span style={{ color: '#3B82F6' }}>help</span> you?
                            </h1>
                            <p style={{ fontSize: '1.2rem', color: '#94A3B8', lineHeight: '1.6', marginBottom: '0' }}>
                                Our dedicated support team is here to ensure you have a seamless experience with SheetWA. Reach out to us through any of the channels below.
                            </p>
                        </div>
                    </div>

                    <div style={{ padding: '60px', maxWidth: '1200px', margin: '0 auto' }}>
                        {/* Support Grid */}
                        <div style={{ 
                            display: 'grid', 
                            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', 
                            gap: '30px',
                            marginBottom: '60px'
                        }}>
                            {/* WhatsApp Card */}
                            <div style={cardStyle} onMouseOver={e => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}>
                                <div style={iconWrapperStyle('#10B981')}>
                                    <MessageCircle size={28} />
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#1E293B', marginBottom: '12px' }}>WhatsApp Support</h3>
                                    <p style={{ color: '#64748B', fontSize: '15px', lineHeight: '1.5' }}>
                                        Get instant help through a direct conversation with our experts. Best for quick technical queries.
                                    </p>
                                </div>
                                <a href="https://wa.me/91XXXXXXXXXX" target="_blank" rel="noopener noreferrer" style={buttonStyle('#10B981')}>
                                    Chat with Us <ExternalLink size={16} />
                                </a>
                            </div>

                            {/* Email Card */}
                            <div style={cardStyle} onMouseOver={e => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}>
                                <div style={iconWrapperStyle('#3B82F6')}>
                                    <Mail size={28} />
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#1E293B', marginBottom: '12px' }}>Email Assistance</h3>
                                    <p style={{ color: '#64748B', fontSize: '15px', lineHeight: '1.5' }}>
                                        For complex issues or billing inquiries, drop us an email and we'll get back to you within 24 hours.
                                    </p>
                                </div>
                                <a href="mailto:support@sheetwa.com" style={buttonStyle('#3B82F6')}>
                                    Send Email <ExternalLink size={16} />
                                </a>
                            </div>

                            {/* Documentation Card */}
                            <div style={cardStyle} onMouseOver={e => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}>
                                <div style={iconWrapperStyle('#8B5CF6')}>
                                    <BookOpen size={28} />
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#1E293B', marginBottom: '12px' }}>Help Center</h3>
                                    <p style={{ color: '#64748B', fontSize: '15px', lineHeight: '1.5' }}>
                                        Browse our comprehensive guides and tutorials to learn how to make the most of SheetWA.
                                    </p>
                                </div>
                                <a href="/guidelines" style={buttonStyle('#8B5CF6')}>
                                    Read Guides <ChevronRight size={16} />
                                </a>
                            </div>
                        </div>

                        {/* Secondary Info Section */}
                        <div style={{ 
                            backgroundColor: '#FFFFFF', 
                            borderRadius: '24px', 
                            padding: '48px',
                            border: '1px solid #F1F5F9',
                            display: 'flex',
                            gap: '40px',
                            alignItems: 'center'
                        }}>
                            <div style={{
                                width: '80px',
                                height: '80px',
                                borderRadius: '20px',
                                backgroundColor: '#EFF6FF',
                                color: '#3B82F6',
                                display: 'flex',
                                alignItems: 'center',
                                justifyCenter: 'center',
                                flexShrink: 0
                            }}>
                                <ShieldCheck size={40} style={{ margin: 'auto' }} />
                            </div>
                            <div>
                                <h2 style={{ fontSize: '24px', fontWeight: '800', color: '#1E293B', marginBottom: '12px' }}>Your Success is Our Priority</h2>
                                <p style={{ color: '#64748B', fontSize: '16px', lineHeight: '1.6', maxWidth: '800px' }}>
                                    We are committed to providing the best customer support and assistance to ensure your experience with our products and services is seamless and satisfying. At SheetWA, we value your feedback and strive to continuously improve our platform.
                                </p>
                            </div>
                        </div>
                    </div>
                </main>
            </div>

            <Footer />
        </div>
    );
};

import { ChevronRight } from 'lucide-react';

export default Support;

