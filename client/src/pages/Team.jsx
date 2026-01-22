import React, { useState } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { Users, UserPlus, Info, ChevronLeft, ChevronRight, X, UserCheck } from 'lucide-react';

const Team = () => {
    const { user } = useAuth();
    const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    const tableHeaderStyle = {
        textAlign: 'left',
        padding: '24px 16px',
        fontSize: '14px',
        fontWeight: '500',
        color: '#64748B',
        borderBottom: '1px solid #F1F5F9'
    };

    const actionButtonStyle = {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '10px 20px',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'all 0.2s',
        backgroundColor: '#FFFFFF',
        border: '1px solid #E2E8F0',
        color: '#1E293B'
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
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                            <div>
                                <h1 style={{ fontSize: '2.5rem', fontWeight: '800', color: '#1E293B', marginBottom: '16px' }}>Manage Team</h1>
                                <p style={{ color: '#64748B', fontSize: '15px' }}>Add members, monitor progress, and manage plan durations</p>
                            </div>
                            <div style={{ display: 'flex', gap: '12px' }}>
                                <button style={actionButtonStyle} onClick={() => setIsJoinModalOpen(true)}>
                                    <Users size={18} /> Join Team
                                </button>
                                <button style={{ ...actionButtonStyle }} onClick={() => setIsCreateModalOpen(true)}>
                                    <UserPlus size={18} /> Create Team
                                </button>
                            </div>
                        </div>

                        {/* Info Alert */}
                        <div style={{
                            backgroundColor: '#E0F2FE',
                            border: 'none',
                            borderRadius: '8px',
                            padding: '14px 20px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            color: '#0369A1',
                            fontSize: '14px',
                            fontWeight: '500',
                            marginTop: '24px',
                            marginBottom: '32px'
                        }}>
                            <Info size={18} />
                            A separate plan is required for each team member.
                        </div>

                        {/* Table Section */}
                        <div style={{
                            border: '1px solid #F1F5F9',
                            borderRadius: '12px',
                            overflow: 'hidden',
                            backgroundColor: '#FFFFFF'
                        }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ backgroundColor: '#FFFFFF' }}>
                                        <th style={tableHeaderStyle}>Number</th>
                                        <th style={tableHeaderStyle}>Plan</th>
                                        <th style={tableHeaderStyle}>Activation Date</th>
                                        <th style={tableHeaderStyle}>Expiry Date</th>
                                        <th style={tableHeaderStyle}>Status</th>
                                        <th style={tableHeaderStyle}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr style={{ height: '240px' }}>
                                        <td colSpan="6" style={{ textAlign: 'center', color: '#94A3B8', fontSize: '16px', fontWeight: '500' }}>
                                            No Members found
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

            {/* Join Team Modal */}
            {isJoinModalOpen && (
                <div style={modalOverlayStyle} onClick={() => setIsJoinModalOpen(false)}>
                    <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', width: '500px', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
                        <div style={modalHeaderStyle}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ backgroundColor: 'rgba(255,255,255,0.2)', padding: '8px', borderRadius: '8px' }}>
                                    <UserPlus size={20} />
                                </div>
                                <h2 style={{ fontSize: '20px', fontWeight: '700', margin: 0 }}>Join Team</h2>
                            </div>
                            <X size={20} style={{ cursor: 'pointer' }} onClick={() => setIsJoinModalOpen(false)} />
                        </div>

                        <div style={{ padding: '32px' }}>
                            <div style={{ marginBottom: '24px' }}>
                                <label style={{ display: 'block', fontSize: '15px', fontWeight: '700', color: '#334155', marginBottom: '12px' }}>Admin Code</label>
                                <input
                                    type="text"
                                    style={{
                                        width: '100%',
                                        padding: '12px 16px',
                                        borderRadius: '8px',
                                        border: '1px solid #E2E8F0',
                                        fontSize: '15px',
                                        outline: 'none'
                                    }}
                                />
                            </div>

                            <div style={{
                                backgroundColor: '#F0F9FF',
                                color: '#0369A1',
                                padding: '16px',
                                borderRadius: '8px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                marginBottom: '20px',
                                fontSize: '14px'
                            }}>
                                <Info size={18} />
                                No WhatsApp number associated with this account was found.
                            </div>

                            <ul style={{ padding: 0, margin: 0, listStyle: 'none', color: '#64748B', fontSize: '14px', lineHeight: '1.8' }}>
                                <li style={{ display: 'flex', gap: '8px' }}>
                                    <span style={{ color: '#94A3B8' }}>•</span>
                                    <span>If the required number doesn't appear in the dropdown, please log in to the SheetWA extension using the required number.</span>
                                </li>
                                <li style={{ display: 'flex', gap: '8px' }}>
                                    <span style={{ color: '#94A3B8' }}>•</span>
                                    <span>Your team admin will be able to view your message reports.</span>
                                </li>
                                <li style={{ display: 'flex', gap: '8px' }}>
                                    <span style={{ color: '#94A3B8' }}>•</span>
                                    <span>Your current plan and usage details will be visible to the team admin.</span>
                                </li>
                            </ul>
                        </div>

                        <div style={{ padding: '0 32px 32px', display: 'flex', justifyContent: 'flex-end' }}>
                            <button style={{
                                background: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%)',
                                color: '#FFFFFF',
                                border: 'none',
                                padding: '10px 40px',
                                borderRadius: '8px',
                                fontWeight: '700',
                                fontSize: '15px',
                                cursor: 'pointer'
                            }}>
                                Join
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Create Team Modal */}
            {isCreateModalOpen && (
                <div style={modalOverlayStyle} onClick={() => setIsCreateModalOpen(false)}>
                    <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', width: '500px', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
                        <div style={modalHeaderStyle}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ backgroundColor: 'rgba(255,255,255,0.2)', padding: '8px', borderRadius: '8px' }}>
                                    <UserPlus size={20} />
                                </div>
                                <h2 style={{ fontSize: '20px', fontWeight: '700', margin: 0 }}>Create Team</h2>
                            </div>
                            <X size={20} style={{ cursor: 'pointer' }} onClick={() => setIsCreateModalOpen(false)} />
                        </div>

                        <div style={{ padding: '32px' }}>
                            <div style={{ display: 'flex', marginBottom: '24px' }}>
                                <span style={{ width: '120px', fontSize: '16px', fontWeight: '700', color: '#334155' }}>Email</span>
                                <span style={{ fontSize: '16px', color: '#334155' }}>{user?.email || 'user@example.com'}</span>
                            </div>
                            <div style={{ display: 'flex', marginBottom: '32px' }}>
                                <span style={{ width: '120px', fontSize: '16px', fontWeight: '700', color: '#334155' }}>Admin Code</span>
                                <span style={{ fontSize: '16px', color: '#334155' }}>8678</span>
                            </div>

                            <p style={{ color: '#64748B', fontSize: '14px', margin: 0 }}>
                                Please take note of the above email address and the Admin code.
                            </p>
                        </div>

                        <div style={{ padding: '0 32px 32px', display: 'flex', justifyContent: 'flex-end' }}>
                            {/* Placeholder for footer if needed based on screenshot, though your screenshot shows it empty at the bottom right until a button might appear */}
                            {/* The Create Team screenshot doesn't show a clear 'Create' button at the bottom right like Join does, but I'll add a placeholder if needed */}
                        </div>
                    </div>
                </div>
            )}

            <Footer />
        </div>
    );
};

export default Team;
