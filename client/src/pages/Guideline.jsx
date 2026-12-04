import React from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { ShieldCheck, UserCheck, Clock, UserMinus, AlertCircle } from 'lucide-react';

const Guideline = () => {
    return (
        <div style={{ backgroundColor: '#FFFFFF', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Header />

            <div style={{ display: 'flex', flex: 1 }}>
                <Sidebar />

                <main style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
                    <div style={{ padding: '40px 60px' }}>
                        <h1 style={{ fontSize: '2.5rem', fontWeight: '800', color: '#1E293B', marginBottom: '16px' }}>Guidelines</h1>
                        <p style={{ color: '#64748B', fontSize: '15px' }}>
                            View our usage guidelines and best practices here.
                        </p>

                        <div style={{ marginTop: '40px', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' }}>
                            <div style={{ backgroundColor: '#F8FAFC', padding: '32px', borderRadius: '16px', border: '1px solid #F1F5F9' }}>
                                <div style={{ backgroundColor: '#DBEAFE', color: '#3B82F6', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                                    <ShieldCheck size={24} />
                                </div>
                                <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#1E293B', marginBottom: '12px' }}>Account Safety & Anti-Ban</h3>
                                <ul style={{ padding: 0, margin: 0, listStyle: 'none', color: '#64748B', fontSize: '14px', lineHeight: '1.8' }}>
                                    <li>• Always use random time delays (min 5-10s) between messages.</li>
                                    <li>• Warm up new WhatsApp accounts by sending few messages daily.</li>
                                    <li>• Avoid sending bulk messages to numbers that haven't saved your contact.</li>
                                    <li>• Use a verified Business account if possible for higher limits.</li>
                                </ul>
                            </div>

                            <div style={{ backgroundColor: '#F8FAFC', padding: '32px', borderRadius: '16px', border: '1px solid #F1F5F9' }}>
                                <div style={{ backgroundColor: '#F5F3FF', color: '#8B5CF6', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                                    <UserCheck size={24} />
                                </div>
                                <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#1E293B', marginBottom: '12px' }}>Message Personalization</h3>
                                <ul style={{ padding: 0, margin: 0, listStyle: 'none', color: '#64748B', fontSize: '14px', lineHeight: '1.8' }}>
                                    <li>• Use variables like {"{{Name}}"} to make every message unique.</li>
                                    <li>• Avoid generic "spammy" greetings like "WIN CASH" or "DEAL INSIDE".</li>
                                    <li>• Vary your message content slightly across the batch (Spintax).</li>
                                    <li>• Personalization significantly reduces the risk of being reported.</li>
                                </ul>
                            </div>

                            <div style={{ backgroundColor: '#F8FAFC', padding: '32px', borderRadius: '16px', border: '1px solid #F1F5F9' }}>
                                <div style={{ backgroundColor: '#FEF2F2', color: '#EF4444', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                                    <UserMinus size={24} />
                                </div>
                                <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#1E293B', marginBottom: '12px' }}>Respect Privacy</h3>
                                <ul style={{ padding: 0, margin: 0, listStyle: 'none', color: '#64748B', fontSize: '14px', lineHeight: '1.8' }}>
                                    <li>• Always provide an easy way for users to unsubscribe.</li>
                                    <li>• Promptly add numbers to your "Unsubscribe List" when requested.</li>
                                    <li>• Don't send messages during late-night or early-morning hours.</li>
                                    <li>• Keep your contact list clean and updated regularly.</li>
                                </ul>
                            </div>

                            <div style={{ backgroundColor: '#F8FAFC', padding: '32px', borderRadius: '16px', border: '1px solid #F1F5F9' }}>
                                <div style={{ backgroundColor: '#ECFDF5', color: '#10B981', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                                    <Clock size={24} />
                                </div>
                                <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#1E293B', marginBottom: '12px' }}>Frequency & Timing</h3>
                                <ul style={{ padding: 0, margin: 0, listStyle: 'none', color: '#64748B', fontSize: '14px', lineHeight: '1.8' }}>
                                    <li>• Space out large campaigns over several hours rather than minutes.</li>
                                    <li>• Monitor your WhatsApp account's engagement regularly.</li>
                                    <li>• Stop campaigns immediately if you receive multiple reports.</li>
                                    <li>• Follow local regulations regarding digital marketing and privacy.</li>
                                </ul>
                            </div>
                        </div>

                        <div style={{ marginTop: '40px', padding: '24px', backgroundColor: '#FFFBEB', border: '1px solid #FEF3C7', borderRadius: '12px', display: 'flex', gap: '16px' }}>
                            <div style={{ color: '#D97706' }}><AlertCircle size={24} /></div>
                            <div>
                                <h4 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: '700', color: '#92400E' }}>Important Warning</h4>
                                <p style={{ margin: 0, fontSize: '14px', color: '#B45309', lineHeight: '1.5' }}>
                                    SheetWA is a tool for professional communication. Sending unsolicited spam messages is against WhatsApp's Terms of Service and may result in permanent suspension of your account. Use this tool responsibly.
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

export default Guideline;
