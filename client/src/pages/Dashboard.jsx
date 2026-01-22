import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import {
    Radio,
    CheckCircle,
    XCircle,
    Send,
    AlertCircle,
    Calendar,
    Smartphone,
    ExternalLink,
    ChevronRight,
    MessageSquare,
    Zap
} from 'lucide-react';

const Dashboard = () => {
    const { user, logout, isExtensionInstalled } = useAuth();
    const [connection, setConnection] = useState(null);
    const [loading, setLoading] = useState(true);
    const [logs, setLogs] = useState([]);
    const [stats, setStats] = useState({
        sentToday: 12,
        failedToday: 0,
        monthlyCount: 450
    });

    const fetchDashboardData = async () => {
        try {
            const token = user?.token;
            if (!token) return;
            const headers = { Authorization: `Bearer ${token}` };

            // Fetch Connection Status
            const connRes = await fetch('http://localhost:5000/api/connection', { headers });
            const connData = await connRes.json();
            setConnection(connRes.ok ? connData : null);

            // Fetch Stats
            const statsRes = await fetch('http://localhost:5000/api/usage/stats', { headers });
            if (statsRes.ok) setStats(await statsRes.json());

            // Fetch Logs
            const logRes = await fetch('http://localhost:5000/api/usage/logs', { headers });
            if (logRes.ok) {
                setLogs(await logRes.json());
            }
        } catch (error) {
            console.error("Error fetching dashboard data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            fetchDashboardData();
        }
    }, [user]);

    const handleSimulateScan = async () => {
        try {
            await fetch('http://localhost:5000/api/connection/scan', {
                method: 'POST',
                headers: { Authorization: `Bearer ${user.token}` }
            });
            fetchDashboardData();
        } catch (e) { console.error(e); }
    };

    const cardStyle = {
        backgroundColor: '#FFFFFF',
        padding: '24px',
        borderRadius: '16px',
        border: '1px solid #F1F5F9',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
    };

    const statValueStyle = {
        fontSize: '28px',
        fontWeight: '800',
        color: '#1E293B',
        margin: 0
    };

    const statLabelStyle = {
        fontSize: '14px',
        fontWeight: '600',
        color: '#64748B',
        textTransform: 'uppercase',
        letterSpacing: '0.05em'
    };

    return (
        <div style={{ backgroundColor: '#FFFFFF', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Header />

            <div style={{ display: 'flex', flex: 1 }}>
                <Sidebar />

                <main style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
                    <div style={{ padding: '40px 60px' }}>
                        {/* Welcome Header */}
                        <div style={{ marginBottom: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h1 style={{ fontSize: '2.5rem', fontWeight: '800', color: '#1E293B', marginBottom: '8px' }}>
                                    Welcome back, {user?.name || 'User'}
                                </h1>
                                <p style={{ color: '#64748B', fontSize: '16px' }}>
                                    Here's what's happening with your WhatsApp campaigns today.
                                </p>
                            </div>
                            <div style={{ display: 'flex', gap: '12px' }}>
                                <button
                                    onClick={() => window.open('https://wa.me/', '_blank')}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        padding: '10px 20px',
                                        borderRadius: '8px',
                                        fontSize: '14px',
                                        fontWeight: '600',
                                        cursor: 'pointer',
                                        backgroundColor: '#FFFFFF',
                                        border: '1px solid #E2E8F0',
                                        color: '#1E293B'
                                    }}>
                                    Open WhatsApp Web <ExternalLink size={16} />
                                </button>
                            </div>
                        </div>

                        {/* Stats Row */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '40px' }}>
                            <div style={cardStyle}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={statLabelStyle}>Messages Sent</span>
                                    <div style={{ backgroundColor: '#DBEAFE', padding: '8px', borderRadius: '10px', color: '#3B82F6' }}>
                                        <Send size={20} />
                                    </div>
                                </div>
                                <h2 style={statValueStyle}>{stats.sentToday || 0}</h2>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: '#10B981', fontWeight: '600' }}>
                                    <span>Today's Activity</span>
                                </div>
                            </div>

                            <div style={cardStyle}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={statLabelStyle}>Failed Messages</span>
                                    <div style={{ backgroundColor: '#FEE2E2', padding: '8px', borderRadius: '10px', color: '#EF4444' }}>
                                        <AlertCircle size={20} />
                                    </div>
                                </div>
                                <h2 style={statValueStyle}>{stats.failedToday || 0}</h2>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: '#EF4444', fontWeight: '600' }}>
                                    <span>Requires Attention</span>
                                </div>
                            </div>

                            <div style={cardStyle}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={statLabelStyle}>Monthly Total</span>
                                    <div style={{ backgroundColor: '#F5F3FF', padding: '8px', borderRadius: '10px', color: '#8B5CF6' }}>
                                        <Calendar size={20} />
                                    </div>
                                </div>
                                <h2 style={statValueStyle}>{stats.monthlyCount || 0}</h2>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: '#8B5CF6', fontWeight: '600' }}>
                                    <span>Current Billing Cycle</span>
                                </div>
                            </div>
                        </div>

                        {/* Detailed Status Grid */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '40px' }}>
                            {/* Connection Card */}
                            <div style={{ ...cardStyle, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                                    <div style={{
                                        backgroundColor: connection?.status === 'connected' ? '#D1FAE5' : '#FEE2E2',
                                        padding: '16px',
                                        borderRadius: '16px',
                                        color: connection?.status === 'connected' ? '#10B981' : '#EF4444'
                                    }}>
                                        <Smartphone size={32} />
                                    </div>
                                    <div>
                                        <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1E293B', margin: '0 0 4px 0' }}>WhatsApp Connection</h3>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: connection?.status === 'connected' ? '#10B981' : '#EF4444' }}></div>
                                            <span style={{ fontSize: '14px', fontWeight: '600', color: '#64748B', textTransform: 'capitalize' }}>
                                                {connection?.status || 'Disconnected'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                {connection?.status !== 'connected' ? (
                                    <button
                                        onClick={handleSimulateScan}
                                        style={{
                                            backgroundColor: '#3B82F6',
                                            color: '#FFFFFF',
                                            border: 'none',
                                            borderRadius: '8px',
                                            padding: '10px 20px',
                                            fontSize: '14px',
                                            fontWeight: '600',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '8px'
                                        }}>
                                        <Radio size={16} /> Connect Device
                                    </button>
                                ) : (
                                    <div style={{ textAlign: 'right' }}>
                                        <p style={{ fontSize: '12px', color: '#94A3B8', margin: 0 }}>Connected as</p>
                                        <p style={{ fontSize: '15px', fontWeight: '700', color: '#1E293B', margin: 0 }}>{connection?.phoneNumber}</p>
                                    </div>
                                )}
                            </div>

                            {/* Extension Status Card */}
                            <div style={{ ...cardStyle, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                                    <div style={{
                                        backgroundColor: isExtensionInstalled ? '#F5F3FF' : '#FFF7ED',
                                        padding: '16px',
                                        borderRadius: '16px',
                                        color: isExtensionInstalled ? '#8B5CF6' : '#F97316'
                                    }}>
                                        <Zap size={32} />
                                    </div>
                                    <div>
                                        <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1E293B', margin: '0 0 4px 0' }}>SheetWA Extension</h3>
                                        <span style={{ fontSize: '14px', fontWeight: '600', color: isExtensionInstalled ? '#10B981' : '#F97316' }}>
                                            {isExtensionInstalled ? 'Active & Running' : 'Extension Required'}
                                        </span>
                                    </div>
                                </div>
                                {!isExtensionInstalled && (
                                    <button
                                        style={{
                                            backgroundColor: '#1E293B',
                                            color: '#FFFFFF',
                                            border: 'none',
                                            borderRadius: '8px',
                                            padding: '10px 20px',
                                            fontSize: '14px',
                                            fontWeight: '600',
                                            cursor: 'pointer'
                                        }}>
                                        Fix Now
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Recent Activity Table */}
                        <div style={{ ...cardStyle, padding: 0, overflow: 'hidden' }}>
                            <div style={{ padding: '24px', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#1E293B', margin: 0 }}>Recent Messages</h3>
                                <button style={{ border: 'none', backgroundColor: 'transparent', color: '#3B82F6', fontWeight: '600', fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    View Full Report <ChevronRight size={16} />
                                </button>
                            </div>
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr style={{ backgroundColor: '#F8FAFC' }}>
                                            <th style={{ textAlign: 'left', padding: '16px 24px', fontSize: '13px', fontWeight: '600', color: '#64748B', textTransform: 'uppercase' }}>Recipient</th>
                                            <th style={{ textAlign: 'left', padding: '16px 24px', fontSize: '13px', fontWeight: '600', color: '#64748B', textTransform: 'uppercase' }}>Time</th>
                                            <th style={{ textAlign: 'left', padding: '16px 24px', fontSize: '13px', fontWeight: '600', color: '#64748B', textTransform: 'uppercase' }}>Status</th>
                                            <th style={{ textAlign: 'left', padding: '16px 24px', fontSize: '13px', fontWeight: '600', color: '#64748B', textTransform: 'uppercase' }}>Source</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {logs.length > 0 ? (
                                            logs.map((log, i) => (
                                                <tr key={i} style={{ borderBottom: '1px solid #F1F5F9' }}>
                                                    <td style={{ padding: '16px 24px', fontSize: '15px', fontWeight: '600', color: '#1E293B' }}>{log.recipient}</td>
                                                    <td style={{ padding: '16px 24px', fontSize: '14px', color: '#64748B' }}>
                                                        {new Date(log.createdAt || Date.now()).toLocaleTimeString()}
                                                    </td>
                                                    <td style={{ padding: '16px 24px' }}>
                                                        <span style={{
                                                            padding: '4px 12px',
                                                            borderRadius: '6px',
                                                            backgroundColor: log.status === 'sent' ? '#D1FAE5' : '#FEE2E2',
                                                            color: log.status === 'sent' ? '#065F46' : '#B91C1C',
                                                            fontSize: '12px',
                                                            fontWeight: '700',
                                                            textTransform: 'uppercase'
                                                        }}>
                                                            {log.status}
                                                        </span>
                                                    </td>
                                                    <td style={{ padding: '16px 24px', fontSize: '14px', color: '#94A3B8' }}>{log.clientMeta?.source || 'Web'}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="4" style={{ padding: '60px', textAlign: 'center', color: '#94A3B8' }}>
                                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                                                        <MessageSquare size={48} opacity={0.2} />
                                                        <span>No recent message activity found</span>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </main>
            </div>

            <Footer />
        </div>
    );
};

export default Dashboard;
