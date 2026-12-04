import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { RefreshCw, ChevronLeft, ChevronRight, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

import { API_URL } from '../config';

const MessageReports = () => {
    const { user } = useAuth();
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchReports = async () => {
        const token = user?.token || localStorage.getItem('token');
        if (!token) return;

        try {
            setLoading(true);
            const response = await fetch(`${API_URL}/usage/logs?action=send_message`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setReports(data);
            }
        } catch (error) {
            console.error('Failed to fetch reports:', error);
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

    const getStatusColor = (status) => {
        switch (String(status).toLowerCase()) {
            case 'sent': return '#10B981'; // Green
            case 'failed': return '#EF4444'; // Red
            case 'pending': return '#F59E0B'; // Orange
            default: return '#64748B'; // Gray
        }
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
                            <h1 style={{ fontSize: '2.5rem', fontWeight: '800', color: '#1E293B', margin: 0 }}>Message Reports</h1>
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
                                    cursor: loading ? 'not-allowed' : 'pointer',
                                    backgroundColor: '#FFFFFF',
                                    border: '1px solid #E2E8F0',
                                    color: '#1E293B',
                                    opacity: loading ? 0.7 : 1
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
                                        <th style={tableHeaderStyle}>Recipient / Campaign</th>
                                        <th style={tableHeaderStyle}>Message</th>
                                        <th style={tableHeaderStyle}>Sent At</th>
                                        <th style={{ ...tableHeaderStyle, textAlign: 'right' }}>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading && reports.length === 0 ? (
                                        <tr style={{ height: '300px' }}>
                                            <td colSpan="4" style={{ textAlign: 'center', color: '#94A3B8', fontSize: '16px', fontWeight: '500' }}>
                                                Loading reports...
                                            </td>
                                        </tr>
                                    ) : reports.length === 0 ? (
                                        <tr style={{ height: '300px' }}>
                                            <td colSpan="4" style={{ textAlign: 'center', color: '#94A3B8', fontSize: '16px', fontWeight: '500' }}>
                                                No Reports Found
                                            </td>
                                        </tr>
                                    ) : (
                                        reports.map((report) => (
                                            <tr key={report._id || report.id} style={{ borderBottom: '1px solid #F8FAFC' }}>
                                                <td style={{ padding: '16px', color: '#334155', fontWeight: '500' }}>
                                                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                        <span style={{ fontSize: '15px' }}>{report.recipient}</span>
                                                        {report.campaign && <span style={{ fontSize: '12px', color: '#94A3B8' }}>{report.campaign}</span>}
                                                    </div>
                                                </td>
                                                <td style={{ padding: '16px', color: '#64748B', maxWidth: '300px' }}>
                                                    <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                        {report.messageText || '-'}
                                                    </div>
                                                </td>
                                                <td style={{ padding: '16px', color: '#64748B' }}>
                                                    {new Date(report.createdAt).toLocaleString()}
                                                </td>
                                                <td style={{ padding: '16px', textAlign: 'right' }}>
                                                    <span style={{
                                                        padding: '6px 12px',
                                                        borderRadius: '20px',
                                                        fontSize: '12px',
                                                        fontWeight: '600',
                                                        backgroundColor: `${getStatusColor(report.status)}15`,
                                                        color: getStatusColor(report.status),
                                                        textTransform: 'capitalize'
                                                    }}>
                                                        {report.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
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
                                {/* Pagination could be implemented here if API supports it */}
                                {/* 
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <button style={{ border: 'none', backgroundColor: 'transparent', color: '#CBD5E1', cursor: 'default' }}>
                                        <ChevronLeft size={18} />
                                    </button>
                                    <button style={{ border: 'none', backgroundColor: 'transparent', color: '#CBD5E1', cursor: 'default' }}>
                                        <ChevronRight size={18} />
                                    </button>
                                </div> 
                                */}
                            </div>
                        </div>
                    </div>
                </main>
            </div>

            <Footer />
        </div>
    );
};

export default MessageReports;
