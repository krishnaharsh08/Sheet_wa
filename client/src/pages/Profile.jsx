import React from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Phone, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const sectionTitleStyle = {
        fontSize: '1.25rem',
        fontWeight: '700',
        color: '#4B5563',
        marginBottom: '1.5rem',
        marginTop: '2rem'
    };

    const cardStyle = {
        backgroundColor: '#FFFFFF',
        borderRadius: '8px',
        border: '1px solid #E5E7EB',
        overflow: 'hidden',
        boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
    };

    const infoRowStyle = {
        display: 'flex',
        alignItems: 'center',
        padding: '16px 24px',
        borderBottom: '1px solid #F3F4F6'
    };

    const labelStyle = {
        width: '140px',
        color: '#6B7280',
        fontSize: '14px',
        fontWeight: '500'
    };

    const valueStyle = {
        color: '#111827',
        fontSize: '15px',
        fontWeight: '600'
    };

    const iconBoxStyle = {
        width: '32px',
        height: '32px',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: '20px',
        backgroundColor: '#F3F4F6'
    };

    return (
        <div style={{ backgroundColor: '#FFFFFF', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Header />

            <div style={{ display: 'flex', flex: 1 }}>
                <Sidebar />

                <main style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
                    <div style={{ padding: '40px 60px' }}>
                        <h1 style={{ fontSize: '2.5rem', fontWeight: '800', color: '#1E293B', marginBottom: '30px' }}>User Profile</h1>

                        {/* Tabs */}
                        <div style={{ borderBottom: '1px solid #E5E7EB', marginBottom: '40px', display: 'flex' }}>
                            <div style={{
                                padding: '12px 10px',
                                fontSize: '14px',
                                fontWeight: '700',
                                color: '#3B82F6',
                                borderBottom: '3px solid #3B82F6',
                                textTransform: 'uppercase',
                                letterSpacing: '0.025em',
                                cursor: 'pointer',
                                height: '100%'
                            }}>
                                General
                            </div>
                        </div>

                        {/* Information Section */}
                        <h2 style={sectionTitleStyle}>Information</h2>
                        <div style={cardStyle}>
                            <div style={infoRowStyle}>
                                <div style={iconBoxStyle}>
                                    <User size={18} color="#3B82F6" />
                                </div>
                                <span style={labelStyle}>Name</span>
                                <span style={valueStyle}>{user?.name || 'Helisha'}</span>
                            </div>
                            <div style={{ ...infoRowStyle, borderBottom: 'none' }}>
                                <div style={iconBoxStyle}>
                                    <Mail size={18} color="#3B82F6" />
                                </div>
                                <span style={labelStyle}>Email</span>
                                <span style={valueStyle}>{user?.email || 'hsdavda11@gmail.com'}</span>
                            </div>
                        </div>

                        {/* WhatsApp Numbers Section */}
                        <h2 style={sectionTitleStyle}>WhatsApp Number(s)</h2>
                        <div style={cardStyle}>
                            <div style={{ ...infoRowStyle, borderBottom: 'none', padding: '24px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                                    <div style={iconBoxStyle}>
                                        <Phone size={18} color="#3B82F6" />
                                    </div>
                                    <span style={labelStyle}>Phone</span>
                                </div>

                                <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                                    <div style={{
                                        backgroundColor: '#F97316',
                                        color: '#FFFFFF',
                                        padding: '7px 18px',
                                        borderRadius: '20px',
                                        fontSize: '12px',
                                        fontWeight: '800',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}>
                                        <ShieldCheck size={14} /> FREE
                                    </div>
                                    <button
                                        onClick={() => navigate('/pricing')}
                                        style={{
                                            backgroundColor: '#3B82F6',
                                            color: '#FFFFFF',
                                            padding: '10px 24px',
                                            borderRadius: '6px',
                                            border: 'none',
                                            fontSize: '14px',
                                            fontWeight: '700',
                                            cursor: 'pointer',
                                            boxShadow: '0 4px 6px -1px rgba(59, 130, 246, 0.2)'
                                        }}>
                                        Upgrade
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Video Section */}
                        <div style={{ marginTop: '50px', maxWidth: '600px' }}>
                            <div style={{
                                borderRadius: '12px',
                                overflow: 'hidden',
                                border: '4px solid #000',
                                backgroundColor: '#000',
                                position: 'relative',
                                cursor: 'pointer'
                            }}>
                                <img
                                    src="https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg"
                                    alt="Video Tutorial"
                                    style={{ width: '100%', display: 'block', opacity: 0.8 }}
                                />
                                <div style={{
                                    position: 'absolute',
                                    top: '50%',
                                    left: '50%',
                                    transform: 'translate(-50%, -50%)',
                                    width: '60px',
                                    height: '60px',
                                    backgroundColor: 'rgba(255,255,255,0.9)',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    <div style={{
                                        width: 0,
                                        height: 0,
                                        borderTop: '10px solid transparent',
                                        borderBottom: '10px solid transparent',
                                        borderLeft: '18px solid #000',
                                        marginLeft: '4px'
                                    }}></div>
                                </div>
                                <div style={{
                                    position: 'absolute',
                                    bottom: '15px',
                                    left: '15px',
                                    color: 'white',
                                    fontSize: '14px',
                                    fontWeight: '600',
                                    textShadow: '0 2px 4px rgba(0,0,0,0.5)'
                                }}>
                                    Best Practices to Send Bulk WhatsApp Messages Safely
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>

            <Footer />
        </div>
    );
};

export default Profile;
