import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import {
    MessageSquare, CheckCircle2, UserCheck, FileText,
    Users, UserMinus, Ban, X, ShieldCheck, Image,
    Video, File, Zap, FastForward, Check
} from 'lucide-react';

const Pricing = () => {
    const navigate = useNavigate();
    const [duration, setDuration] = useState('24'); // '1', '12', '24' months

    const plans = [
        {
            name: 'Free',
            slogan: 'Begin for Free!',
            badge: 'Free Forever',
            price: '0',
            buttonText: 'Install Now',
            topFeatures: [
                { text: '100 Messages/mo', icon: MessageSquare },
                { text: '100 Contacts verify/mo', icon: UserCheck },
                { text: 'Save 1 Message Template', icon: FileText },
                { text: 'Manage Team Member', icon: Users, disabled: true },
                { text: 'Unsubscribe List', icon: UserMinus, disabled: true },
                { text: 'Auto-ignore Invalid Numbers', icon: Ban, disabled: true },
                { text: 'Remove SheetWA watermark', icon: X, disabled: true },
                { text: 'Multiple Attachments', icon: X, disabled: true },
            ],
            moreFeatures: [
                'Send Images', 'Send Videos', 'Send Documents', 'Message Personalization', 'Message Preview', 'Quick Reply'
            ]
        },
        {
            name: 'Basic',
            slogan: 'Message More, Spend Less!',
            originalPrice: '499',
            price: duration === '1' ? '499' : duration === '12' ? '449' : '399',
            discount: duration === '1' ? null : duration === '12' ? '10% OFF' : '20% OFF',
            buttonText: 'Choose Plan',
            topFeatures: [
                { text: '1,000 Messages/mo', icon: MessageSquare },
                { text: '1,000 Contacts verify/mo', icon: UserCheck },
                { text: 'Save 10 Msg Templates', icon: FileText },
                { text: 'Manage Team Member', icon: Users },
                { text: 'Unsubscribe List (upto 10)', icon: UserMinus },
                { text: 'Auto-ignore Invalid Numbers', icon: Ban },
                { text: 'Remove SheetWA watermark', icon: ShieldCheck },
                { text: 'Multiple Attachments', icon: X, disabled: true },
            ],
            moreFeatures: [
                'Send Images', 'Send Videos', 'Send Documents', 'Message Personalization', 'Message Preview', 'Quick Reply'
            ]
        },
        {
            name: 'Pro',
            slogan: 'Unleash Unlimited Messaging!',
            originalPrice: '999',
            price: duration === '1' ? '999' : duration === '12' ? '899' : '799',
            discount: duration === '1' ? null : duration === '12' ? '10% OFF' : '20% OFF',
            buttonText: 'Choose Plan',
            isPopular: true,
            topFeatures: [
                { text: 'Unlimited Messages', icon: MessageSquare },
                { text: 'Unlimited Contacts verify', icon: UserCheck },
                { text: 'Save 20 Msg Templates', icon: FileText },
                { text: 'Manage Team Member', icon: Users },
                { text: 'Unsubscribe List (upto 40)', icon: UserMinus },
                { text: 'Auto-ignore Invalid Numbers', icon: Ban },
                { text: 'Remove SheetWA watermark', icon: ShieldCheck },
                { text: 'Multiple Attachments (upto 6)', icon: FileText },
            ],
            moreFeatures: [
                'Send Images', 'Send Videos', 'Send Documents', 'Message Personalization', 'Message Preview', 'Quick Reply', 'Privacy Protect'
            ]
        }
    ];

    const toggleStyle = (active) => ({
        padding: '10px 24px',
        borderRadius: '30px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
        border: 'none',
        backgroundColor: active ? '#3B82F6' : 'transparent',
        color: active ? '#FFFFFF' : '#475569',
        transition: 'all 0.2s',
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
    });

    return (
        <div style={{ backgroundColor: '#FFFFFF', minHeight: '100vh' }}>
            <Header />

            <main style={{ padding: '80px 24px' }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto', textAlign: 'center' }}>
                    <h1 style={{ fontSize: '3.5rem', fontWeight: '800', color: '#334155', marginBottom: '24px' }}>
                        Pricing that works for you
                    </h1>
                    <p style={{ fontSize: '1.25rem', color: '#64748B', marginBottom: '48px' }}>
                        Effortlessly send bulk WhatsApp messages. Free trial available. Try now!
                    </p>

                    {/* Freq Toggle */}
                    <div style={{
                        display: 'inline-flex',
                        backgroundColor: '#F1F5F9',
                        padding: '6px',
                        borderRadius: '40px',
                        marginBottom: '64px'
                    }}>
                        <button onClick={() => setDuration('1')} style={toggleStyle(duration === '1')}>One Month</button>
                        <button onClick={() => setDuration('12')} style={toggleStyle(duration === '12')}>
                            One Year <span style={{ fontSize: '10px', backgroundColor: duration === '12' ? '#DBEAFE' : '#E2E8F0', color: '#1D4ED8', padding: '2px 8px', borderRadius: '10px' }}>10% OFF</span>
                        </button>
                        <button onClick={() => setDuration('24')} style={toggleStyle(duration === '24')}>
                            Two Years <span style={{ fontSize: '10px', backgroundColor: duration === '24' ? '#DBEAFE' : '#E2E8F0', color: '#1D4ED8', padding: '2px 8px', borderRadius: '10px' }}>20% OFF</span>
                        </button>
                    </div>

                    {/* Pricing Cards */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '24px' }}>
                        {plans.map((plan) => (
                            <div key={plan.name} style={{
                                backgroundColor: '#FFFFFF',
                                borderRadius: '24px',
                                border: plan.isPopular ? '2px solid #3B82F6' : '1px solid #E2E8F0',
                                padding: '40px',
                                textAlign: 'center',
                                display: 'flex',
                                flexDirection: 'column',
                                boxShadow: plan.isPopular ? '0 20px 25px -5px rgba(59, 130, 246, 0.1)' : 'none'
                            }}>
                                <h2 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#3B82F6', marginBottom: '8px' }}>{plan.name}</h2>
                                <p style={{ color: '#64748B', fontSize: '14px', marginBottom: '24px' }}>{plan.slogan}</p>

                                {plan.badge ? (
                                    <div style={{ backgroundColor: '#DBEAFE', color: '#1D4ED8', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '700', display: 'inline-block', margin: '0 auto 16px' }}>
                                        {plan.badge}
                                    </div>
                                ) : (
                                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                                        <span style={{ color: '#94A3B8', textDecoration: 'line-through', fontSize: '1.25rem' }}>₹{plan.originalPrice}</span>
                                        <span style={{ backgroundColor: '#FEE2E2', color: '#991B1B', padding: '2px 10px', borderRadius: '10px', fontSize: '12px', fontWeight: '700' }}>{plan.discount}</span>
                                    </div>
                                )}

                                <div style={{ fontSize: '3rem', fontWeight: '800', color: '#1E293B', marginBottom: '8px' }}>
                                    ₹{plan.price}
                                </div>
                                <p style={{ color: '#64748B', fontSize: '14px', marginBottom: '32px' }}>/number/month</p>

                                <button onClick={() => plan.name !== 'Free' && navigate(`/checkout?plan=${plan.name.toLowerCase()}&months=${duration}`)} style={{
                                    backgroundColor: '#3B82F6',
                                    color: '#FFFFFF',
                                    padding: '12px 24px',
                                    borderRadius: '30px',
                                    fontWeight: '700',
                                    border: 'none',
                                    cursor: 'pointer',
                                    marginBottom: '40px',
                                    transition: 'all 0.2s'
                                }}>
                                    {plan.buttonText}
                                </button>

                                <div style={{ textAlign: 'left' }}>
                                    <h3 style={{ fontSize: '1.125rem', fontWeight: '700', color: '#1E293B', marginBottom: '24px', textAlign: 'center' }}>Top features</h3>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '32px', borderTop: '1px solid #F1F5F9', paddingTop: '24px' }}>
                                        {plan.topFeatures.map((feat, i) => (
                                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', color: feat.disabled ? '#CBD5E1' : '#475569' }}>
                                                <feat.icon size={20} color={feat.disabled ? '#CBD5E1' : '#3B82F6'} />
                                                <span style={{ fontSize: '14px', fontWeight: '500' }}>{feat.text}</span>
                                            </div>
                                        ))}
                                    </div>

                                    <h3 style={{ fontSize: '1.125rem', fontWeight: '700', color: '#1E293B', marginBottom: '24px', textAlign: 'center' }}>More features</h3>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                        {plan.moreFeatures.map((feat, i) => (
                                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#475569' }}>
                                                <div style={{ width: '20px', height: '20px', borderRadius: '50%', border: '1px solid #3B82F6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <Check size={12} color="#3B82F6" strokeWidth={3} />
                                                </div>
                                                <span style={{ fontSize: '14px', fontWeight: '500' }}>{feat}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default Pricing;
