import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { Users, UserPlus, Info, ChevronLeft, ChevronRight, X, UserCheck, LogOut } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const Team = () => {
    const { user } = useAuth();
    const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [teamStatus, setTeamStatus] = useState({ adminCode: '', teamAdmin: null, isMember: false });
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [joinCode, setJoinCode] = useState('');
    const [isJoining, setIsJoining] = useState(false);

    const fetchTeamData = async () => {
        setLoading(true);
        try {
            const token = user?.token || localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };

            const [statusRes, membersRes] = await Promise.all([
                fetch(`${API_URL}/team/status`, { headers }),
                fetch(`${API_URL}/team/members`, { headers })
            ]);

            if (statusRes.ok) setTeamStatus(await statusRes.json());
            if (membersRes.ok) setMembers(await membersRes.json());
        } catch (error) {
            console.error("Failed to fetch team data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            fetchTeamData();
        }
    }, [user]);

    const handleJoin = async () => {
        if (!joinCode) return;
        setIsJoining(true);
        try {
            const token = user?.token || localStorage.getItem('token');
            const res = await fetch(`${API_URL}/team/join`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ adminCode: joinCode })
            });

            const data = await res.json();
            if (res.ok) {
                alert(data.message);
                setIsJoinModalOpen(false);
                setJoinCode('');
                fetchTeamData();
            } else {
                alert(data.message);
            }
        } catch {
            alert("Join failed. Please try again.");
        } finally {
            setIsJoining(false);
        }
    };

    const handleLeave = async () => {
        if (!window.confirm("Are you sure you want to leave this team?")) return;
        try {
            const token = user?.token || localStorage.getItem('token');
            const res = await fetch(`${API_URL}/team/leave`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                fetchTeamData();
            }
        } catch (error) {
            console.error("Leave failed", error);
        }
    };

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
                                {teamStatus.isMember ? (
                                    <button style={{ ...actionButtonStyle, color: '#EF4444', borderColor: '#FCA5A5' }} onClick={handleLeave}>
                                        <LogOut size={18} /> Leave {teamStatus.teamAdmin?.name || 'Team'}
                                    </button>
                                ) : (
                                    <button style={actionButtonStyle} onClick={() => setIsJoinModalOpen(true)}>
                                        <Users size={18} /> Join Team
                                    </button>
                                )}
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
                            {teamStatus.isMember 
                                ? `You are a member of ${teamStatus.teamAdmin?.name}'s team.` 
                                : "A separate plan is required for each team member."}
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
                                        <th style={tableHeaderStyle}>Name</th>
                                        <th style={tableHeaderStyle}>Email</th>
                                        <th style={tableHeaderStyle}>Joined Date</th>
                                        <th style={tableHeaderStyle}>Status</th>
                                        <th style={tableHeaderStyle}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr style={{ height: '240px' }}>
                                            <td colSpan="5" style={{ textAlign: 'center', color: '#94A3B8' }}>Loading members...</td>
                                        </tr>
                                    ) : members.length > 0 ? (
                                        members.map(member => (
                                            <tr key={member._id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                                                <td style={{ padding: '16px', fontSize: '14px', fontWeight: '600' }}>{member.name}</td>
                                                <td style={{ padding: '16px', fontSize: '14px', color: '#64748B' }}>{member.email}</td>
                                                <td style={{ padding: '16px', fontSize: '14px', color: '#64748B' }}>{new Date(member.createdAt).toLocaleDateString()}</td>
                                                <td style={{ padding: '16px' }}>
                                                    <span style={{
                                                        padding: '4px 12px',
                                                        borderRadius: '20px',
                                                        backgroundColor: member.isActive ? '#DCFCE7' : '#FEE2E2',
                                                        color: member.isActive ? '#166534' : '#991B1B',
                                                        fontSize: '12px',
                                                        fontWeight: '700'
                                                    }}>
                                                        {member.isActive ? 'Active' : 'Inactive'}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '16px' }}>
                                                    <button style={{ border: 'none', background: 'none', color: '#3B82F6', fontWeight: '600', cursor: 'pointer', fontSize: '14px' }}>View Reports</button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr style={{ height: '240px' }}>
                                            <td colSpan="5" style={{ textAlign: 'center', color: '#94A3B8', fontSize: '16px', fontWeight: '500' }}>
                                                No Members found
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
                                <span>{members.length} member(s)</span>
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
                                    value={joinCode}
                                    onChange={(e) => setJoinCode(e.target.value)}
                                    placeholder="Enter 4-digit code"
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

                            <ul style={{ padding: 0, margin: 0, listStyle: 'none', color: '#64748B', fontSize: '14px', lineHeight: '1.8' }}>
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
                            <button 
                                onClick={handleJoin}
                                disabled={isJoining}
                                style={{
                                    background: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%)',
                                    color: '#FFFFFF',
                                    border: 'none',
                                    padding: '10px 40px',
                                    borderRadius: '8px',
                                    fontWeight: '700',
                                    fontSize: '15px',
                                    cursor: isJoining ? 'not-allowed' : 'pointer',
                                    opacity: isJoining ? 0.7 : 1
                                }}>
                                {isJoining ? 'Joining...' : 'Join'}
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
                                <span style={{ fontSize: '24px', fontWeight: '800', color: '#3B82F6', letterSpacing: '2px' }}>
                                    {teamStatus.adminCode || '----'}
                                </span>
                            </div>

                            <p style={{ color: '#64748B', fontSize: '14px', margin: 0 }}>
                                Share this code with your team members so they can join your team.
                            </p>
                        </div>

                        <div style={{ padding: '0 32px 32px', display: 'flex', justifyContent: 'flex-end' }}>
                            <button 
                                onClick={() => setIsCreateModalOpen(false)}
                                style={{
                                    backgroundColor: '#F1F5F9',
                                    color: '#334155',
                                    border: 'none',
                                    padding: '10px 24px',
                                    borderRadius: '8px',
                                    fontWeight: '700',
                                    fontSize: '15px',
                                    cursor: 'pointer'
                                }}>
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <Footer />
        </div>
    );
};

export default Team;

