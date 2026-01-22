import React from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { Handshake, TrendingUp, Users, ShieldCheck } from 'lucide-react';

const Partner = () => {
    const benefitStyle = {
        padding: '32px',
        borderRadius: '24px',
        backgroundColor: '#FFFFFF',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
        border: '1px solid #F1F5F9',
        textAlign: 'center'
    };

    return (
        <div style={{ backgroundColor: '#F8FAFC', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Header />

            <main style={{ flex: 1 }}>
                {/* Hero Section */}
                <section style={{
                    padding: '120px 24px',
                    textAlign: 'center',
                    background: 'linear-gradient(135deg, #EFF6FF 0%, #FFFFFF 100%)'
                }}>
                    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
                        <div style={{
                            fontFamily: "'Dancing Script', cursive",
                            fontSize: '32px',
                            color: '#3B82F6',
                            marginBottom: '20px'
                        }}>
                            Partner with Us
                        </div>
                        <h1 style={{
                            fontSize: '3.5rem',
                            fontWeight: '800',
                            color: '#1E293B',
                            marginBottom: '24px',
                            lineHeight: '1.2'
                        }}>
                            Grow your business by joining the SheetWA network
                        </h1>
                        <p style={{
                            fontSize: '20px',
                            color: '#64748B',
                            lineHeight: '1.6',
                            maxWidth: '750px',
                            margin: '0 auto 48px auto'
                        }}>
                            Join hundreds of agencies and resellers who are scaling their clients' WhatsApp marketing with SheetWA's powerful automation tools.
                        </p>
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
                            Become a Partner
                        </button>
                    </div>
                </section>

                {/* Benefits Grid */}
                <section style={{ padding: '80px 24px', maxWidth: '1200px', margin: '0 auto' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '32px' }}>
                        <div style={benefitStyle}>
                            <Handshake size={48} color="#3B82F6" style={{ marginBottom: '20px' }} />
                            <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#1E293B', marginBottom: '12px' }}>White Label</h3>
                            <p style={{ color: '#64748B', fontSize: '16px' }}>Provide a branded experience to your clients with our white-label solution.</p>
                        </div>
                        <div style={benefitStyle}>
                            <TrendingUp size={48} color="#10B981" style={{ marginBottom: '20px' }} />
                            <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#1E293B', marginBottom: '12px' }}>Recurring Revenue</h3>
                            <p style={{ color: '#64748B', fontSize: '16px' }}>Earn high commissions with our generous recurring revenue partnership model.</p>
                        </div>
                        <div style={benefitStyle}>
                            <ShieldCheck size={48} color="#8B5CF6" style={{ marginBottom: '20px' }} />
                            <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#1E293B', marginBottom: '12px' }}>Priority Support</h3>
                            <p style={{ color: '#64748B', fontSize: '16px' }}>Get access to a dedicated account manager and priority technical support.</p>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
            <style dangerouslySetInnerHTML={{
                __html: `
                @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600&display=swap');
            `}} />
        </div>
    );
};

export default Partner;
