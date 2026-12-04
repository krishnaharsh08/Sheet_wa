import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { RefreshCw, ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const ContactVerifyReports = () => {
    const { user } = useAuth();
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchReports = async () => {
        if (!user?.token) return;
        setLoading(true);
        try {
            const res = await fetch(`${API_URL}/usage/logs?action=contact_verify`, {
                headers: { 'Authorization': `Bearer ${user.token}` }
            });
            const data = await res.json();
            if (res.ok) setReports(data);
        } catch (err) {
            console.error('Error fetching verify reports:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReports();
    }, [user]);

    const tableHeaderStyle = {
        textAlign: 'left',
        padding: '20px 16px',
        fontSize: '14px',
        fontWeight: '500',
        color: '#64748B',
        borderBottom: '1px solid #F1F5F9'
    };

    return (
        <div style={{ backgroundColor: '#FFFFFF', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Header />

            <div style={{ display: 'flex', flex: 1 }}>
                <Sidebar />

                <main style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
                    <div style={{ padding: '40px 60px' }}>
                        {/* Header Section */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                            <h1 style={{ fontSize: '2.5rem', fontWeight: '800', color: '#1E293B', margin: 0 }}>Contact Verify Reports</h1>
                            <button
                                onClick={fetchReports}
                                disabled={loading}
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
                                <RefreshCw size={18} className={loading ? 'animate-spin' : ''} /> {loading ? 'Refreshing...' : 'Refresh'}
                            </button>
                        </div>

                        {/* Table Card */}
                        <div style={{
                            border: '1px solid #F1F5F9',
                            borderRadius: '12px',
                            overflow: 'hidden',
                            backgroundColor: '#FFFFFF',
                            minHeight: '400px',
                            display: 'flex',
                            flexDirection: 'column'
                        }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', flex: 1 }}>
                                <thead>
                                    <tr style={{ backgroundColor: '#FFFFFF' }}>
                                        <th style={tableHeaderStyle}>Verified On</th>
                                        <th style={tableHeaderStyle}>Batch ID</th>
                                        <th style={tableHeaderStyle}>Total Numbers</th>
                                        <th style={{ ...tableHeaderStyle, textAlign: 'right' }}>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading && reports.length === 0 ? (
                                        <tr style={{ height: '300px' }}>
                                            <td colSpan="4" style={{ textAlign: 'center', color: '#94A3B8' }}>Loading reports...</td>
                                        </tr>
                                    ) : reports.length > 0 ? (
                                        reports.map((item) => (
                                            <tr key={item._id} style={{ borderBottom: '1px solid #F8FAFC' }}>
                                                <td style={{ padding: '16px', color: '#64748B' }}>{new Date(item.createdAt).toLocaleString()}</td>
                                                <td style={{ padding: '16px', color: '#1E293B', fontWeight: '600' }}>{item.messageId || 'V-' + item._id.slice(-6)}</td>
                                                <td style={{ padding: '16px', color: '#64748B' }}>{item.recipient || '0'} verified</td>
                                                <td style={{ padding: '16px', textAlign: 'right' }}>
                                                    <span style={{
                                                        padding: '6px 12px',
                                                        borderRadius: '20px',
                                                        fontSize: '12px',
                                                        fontWeight: '600',
                                                        backgroundColor: '#D1FAE5',
                                                        color: '#10B981'
                                                    }}>
                                                        Completed
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr style={{ height: '300px' }}>
                                            <td colSpan="4" style={{ textAlign: 'center', color: '#94A3B8', fontSize: '16px', fontWeight: '500' }}>
                                                No Reports Found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>

                            {/* Pagination Footer */}
                            <div style={{
                                padding: '16px 24px',
                                borderTop: '1px solid #F1F5F9',
                                display: 'flex',
                                justifyContent: 'flex-end',
                                alignItems: 'center',
                                gap: '20px',
                                color: '#64748B',
                                fontSize: '14px'
                            }}>
                                <span>Showing {reports.length} results</span>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <button style={{ border: 'none', backgroundColor: 'transparent', color: '#CBD5E1', cursor: 'default' }}>
                                        <ChevronLeft size={18} />
                                    </button>
                                    <button style={{ border: 'none', backgroundColor: 'transparent', color: '#CBD5E1', cursor: 'default' }}>
                                        <ChevronRight size={18} />
                                    </button>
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

export default ContactVerifyReports;
