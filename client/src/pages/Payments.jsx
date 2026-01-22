import React, { useState } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { CreditCard, ReceiptText, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Payments = () => {
    const navigate = useNavigate();
    const [isModalOpen, setIsModalOpen] = useState(false);

    const tableHeaderStyle = {
        textAlign: 'left',
        padding: '20px 16px',
        fontSize: '14px',
        fontWeight: '500',
        color: '#64748B',
        borderBottom: '1px solid #F1F5F9'
    };

    const modalOverlayStyle = {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        zIndex: 10000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backdropFilter: 'blur(2px)'
    };

    const modalHeaderStyle = {
        background: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%)',
        padding: '20px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        color: '#FFFFFF'
    };

    return (
        <div style={{ backgroundColor: '#FFFFFF', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Header />

            <div style={{ display: 'flex', flex: 1 }}>
                <Sidebar />

                <main style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
                    <div style={{ padding: '40px 60px' }}>
                        {/* Header Section */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
                            <div>
                                <h1 style={{ fontSize: '2.5rem', fontWeight: '800', color: '#1E293B', marginBottom: '16px' }}>Payments</h1>
                                <p style={{ color: '#64748B', fontSize: '15px' }}>
                                    View invoices, manage payments, and update billing details all in one place.
                                </p>
                            </div>
                            <button
                                onClick={() => setIsModalOpen(true)}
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
                                <CreditCard size={18} /> Add Billing Details
                            </button>
                        </div>

                        {/* Table Card */}
                        <div style={{
                            border: '1px solid #F1F5F9',
                            borderRadius: '12px',
                            overflow: 'hidden',
                            backgroundColor: '#FFFFFF',
                            minHeight: '500px'
                        }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ backgroundColor: '#FFFFFF' }}>
                                        <th style={tableHeaderStyle}>Phone Number</th>
                                        <th style={tableHeaderStyle}>Plan</th>
                                        <th style={tableHeaderStyle}>Duration</th>
                                        <th style={tableHeaderStyle}>Payment Date</th>
                                        <th style={tableHeaderStyle}>Amount</th>
                                        <th style={tableHeaderStyle}>Status</th>
                                        <th style={{ ...tableHeaderStyle, textAlign: 'right' }}>Invoice</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td colSpan="7" style={{ height: '400px', textAlign: 'center' }}>
                                            <button
                                                onClick={() => navigate('/pricing')}
                                                style={{
                                                    backgroundColor: 'transparent',
                                                    border: '1px solid #3B82F6',
                                                    color: '#3B82F6',
                                                    borderRadius: '6px',
                                                    padding: '10px 24px',
                                                    fontSize: '14px',
                                                    fontWeight: '600',
                                                    cursor: 'pointer',
                                                    textTransform: 'uppercase',
                                                    letterSpacing: '0.025em'
                                                }}>
                                                EXPLORE PLANS
                                            </button>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </main>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div style={modalOverlayStyle} onClick={() => setIsModalOpen(false)}>
                    <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', width: '500px', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
                        <div style={modalHeaderStyle}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ backgroundColor: 'rgba(255,255,255,0.2)', padding: '8px', borderRadius: '8px' }}>
                                    <ReceiptText size={20} />
                                </div>
                                <div>
                                    <h2 style={{ fontSize: '20px', fontWeight: '700', margin: 0 }}>Billing Details</h2>
                                    <p style={{ fontSize: '12px', margin: '4px 0 0', opacity: 0.9 }}>Your billing details help us generate accurate invoices.</p>
                                </div>
                            </div>
                            <X size={20} style={{ cursor: 'pointer' }} onClick={() => setIsModalOpen(false)} />
                        </div>

                        <div style={{ padding: '32px' }}>
                            <div style={{ marginBottom: '24px' }}>
                                <label style={{ display: 'block', fontSize: '15px', fontWeight: '700', color: '#1E293B', marginBottom: '12px' }}>Name *</label>
                                <input
                                    type="text"
                                    style={{
                                        width: '100%',
                                        padding: '12px 16px',
                                        borderRadius: '6px',
                                        border: '1px solid #333333',
                                        fontSize: '15px',
                                        outline: 'none'
                                    }}
                                />
                            </div>

                            <div style={{ marginBottom: '24px' }}>
                                <label style={{ display: 'block', fontSize: '15px', fontWeight: '700', color: '#1E293B', marginBottom: '12px' }}>Details *</label>
                                <textarea
                                    placeholder="Enter Your Billing Address/ Tax Details"
                                    style={{
                                        width: '100%',
                                        height: '120px',
                                        padding: '16px',
                                        borderRadius: '6px',
                                        border: '1px solid #CCCCCC',
                                        fontSize: '15px',
                                        outline: 'none',
                                        resize: 'none',
                                        color: '#64748B'
                                    }}
                                />
                            </div>
                        </div>

                        <div style={{ padding: '0 32px 32px', display: 'flex', justifyContent: 'flex-end' }}>
                            <button
                                onClick={() => {
                                    alert('Billing details submitted successfully!');
                                    setIsModalOpen(false);
                                }}
                                style={{
                                    background: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%)',
                                    color: '#FFFFFF',
                                    border: 'none',
                                    padding: '10px 40px',
                                    borderRadius: '8px',
                                    fontWeight: '700',
                                    fontSize: '15px',
                                    cursor: 'pointer',
                                    boxShadow: '0 4px 6px -1px rgba(59, 130, 246, 0.3)'
                                }}>
                                Submit
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <Footer />
        </div>
    );
};

export default Payments;
