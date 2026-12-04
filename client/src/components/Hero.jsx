import React from 'react';
import { ArrowRight, Star, ExternalLink, Send, AlertCircle, Calendar, Smartphone, Zap } from 'lucide-react';

const Hero = () => {
    return (
        <section className="section" style={{ paddingBottom: '0' }}>
            <div className="container text-center">
                <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    backgroundColor: '#EFF6FF',
                    color: '#2563EB',
                    padding: '4px 12px',
                    borderRadius: '9999px',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    marginBottom: '1.5rem'
                }}>
                    <Star size={16} fill="currentColor" /> Chrome Featured
                </div>

                <h1 className="text-4xl font-bold mb-4" style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', lineHeight: '1.1' }}>
                    Send Bulk WhatsApp Messages
                </h1>
                <p className="text-xl text-gray mb-8" style={{ maxWidth: '600px', margin: '0 auto 2rem' }}>
                    So easy. So efficient. So amazing. <br />
                    Connect your Google Sheets and send messages instantly.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                    <a href="/signup" className="btn btn-primary" style={{ fontSize: '1.125rem', padding: '1rem 2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        Get Started for Free <ArrowRight size={20} />
                    </a>
                    <p className="text-gray" style={{ fontSize: '0.875rem' }}>No credit card required</p>
                </div>

                {/* Dashboard Preview Placeholder */}
                <div style={{ marginTop: '4rem', border: '1px solid #E5E7EB', borderRadius: '1rem 1rem 0 0', overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}>
                    <div style={{ backgroundColor: '#F9FAFB', padding: '0.75rem', borderBottom: '1px solid #E5E7EB', display: 'flex', gap: '8px' }}>
                        <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#EF4444' }}></div>
                        <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#F59E0B' }}></div>
                        <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#10B981' }}></div>
                    </div>
                    <div style={{ backgroundColor: '#F8FAFC', padding: '30px', overflow: 'hidden' }}>
                        {/* Mock Dashboard Content */}
                        <div style={{ textAlign: 'left', maxWidth: '1000px', margin: '0 auto' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                                <div>
                                    <h3 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#1E293B', margin: 0 }}>Welcome back, krishna harsh</h3>
                                    <p style={{ color: '#64748B', fontSize: '14px', margin: '4px 0 0 0' }}>Here's what's happening with your WhatsApp campaigns today.</p>
                                </div>
                                <div style={{ backgroundColor: 'white', border: '1px solid #E2E8F0', padding: '8px 16px', borderRadius: '8px', fontSize: '12px', fontWeight: '600', color: '#1E293B', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    Open WhatsApp Web <ExternalLink size={14} />
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
                                {[
                                    { label: 'MESSAGES SENT', value: '0', color: '#3B82F6', icon: <Send size={16} />, sub: "Today's Activity", subColor: '#10B981' },
                                    { label: 'FAILED MESSAGES', value: '0', color: '#EF4444', icon: <AlertCircle size={16} />, sub: "Requires Attention", subColor: '#EF4444' },
                                    { label: 'MONTHLY TOTAL', value: '0', color: '#8B5CF6', icon: <Calendar size={16} />, sub: "Current Billing Cycle", subColor: '#8B5CF6' }
                                ].map((stat, i) => (
                                    <div key={i} style={{ backgroundColor: 'white', padding: '16px', borderRadius: '12px', border: '1px solid #F1F5F9' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                            <span style={{ fontSize: '10px', fontWeight: '700', color: '#64748B' }}>{stat.label}</span>
                                            <div style={{ color: stat.color, backgroundColor: `${stat.color}15`, padding: '4px', borderRadius: '6px' }}>{stat.icon}</div>
                                        </div>
                                        <div style={{ fontSize: '24px', fontWeight: '800', color: '#1E293B', marginBottom: '4px' }}>{stat.value}</div>
                                        <div style={{ fontSize: '11px', fontWeight: '600', color: stat.subColor }}>{stat.sub}</div>
                                    </div>
                                ))}
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                                <div style={{ backgroundColor: 'white', padding: '16px', borderRadius: '12px', border: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <div style={{ backgroundColor: '#FEE2E2', color: '#EF4444', padding: '10px', borderRadius: '10px' }}><Smartphone size={20} /></div>
                                        <div>
                                            <div style={{ fontSize: '14px', fontWeight: '700', color: '#1E293B' }}>WhatsApp Connection</div>
                                            <div style={{ fontSize: '12px', color: '#EF4444', fontWeight: '600' }}>● Disconnected</div>
                                        </div>
                                    </div>
                                    <div style={{ backgroundColor: '#3B82F6', color: 'white', padding: '8px 16px', borderRadius: '8px', fontSize: '12px', fontWeight: '600' }}>Connect Device</div>
                                </div>
                                <div style={{ backgroundColor: 'white', padding: '16px', borderRadius: '12px', border: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <div style={{ backgroundColor: '#F5F3FF', color: '#8B5CF6', padding: '10px', borderRadius: '10px' }}><Zap size={20} /></div>
                                    <div>
                                        <div style={{ fontSize: '14px', fontWeight: '700', color: '#1E293B' }}>SheetWA Extension</div>
                                        <div style={{ fontSize: '12px', color: '#10B981', fontWeight: '600' }}>Active & Running</div>
                                    </div>
                                </div>
                            </div>

                            <div style={{ backgroundColor: 'white', borderRadius: '12px', border: '1px solid #F1F5F9', padding: '16px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                    <span style={{ fontSize: '14px', fontWeight: '800', color: '#1E293B' }}>Recent Messages</span>
                                    <span style={{ fontSize: '12px', fontWeight: '600', color: '#3B82F6' }}>View Full Report →</span>
                                </div>
                                <div style={{ height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94A3B8', fontSize: '13px', borderTop: '1px solid #F1F5F9' }}>
                                    No recent message activity found
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
