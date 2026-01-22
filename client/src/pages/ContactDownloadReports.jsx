import React from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { RefreshCw, ChevronLeft, ChevronRight, ArrowUp } from 'lucide-react';

const ContactDownloadReports = () => {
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
                            <h1 style={{ fontSize: '2.5rem', fontWeight: '800', color: '#1E293B', margin: 0 }}>Contact Download Reports</h1>
                            <button
                                onClick={() => window.location.reload()}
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
                                <RefreshCw size={18} /> Refresh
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
                                        <th style={tableHeaderStyle}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                Downloaded On <ArrowUp size={14} />
                                            </div>
                                        </th>
                                        <th style={tableHeaderStyle}>Source Name</th>
                                        <th style={tableHeaderStyle}>File Name</th>
                                        <th style={{ ...tableHeaderStyle, textAlign: 'right' }}>Downloaded</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr style={{ height: '300px' }}>
                                        <td colSpan="4" style={{ textAlign: 'center', color: '#94A3B8', fontSize: '16px', fontWeight: '500' }}>
                                            No Reports Found
                                        </td>
                                    </tr>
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
                                <span>0–0 of 0</span>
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

export default ContactDownloadReports;
