import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { ListFilter, PlusCircle, ChevronLeft, ChevronRight, ChevronDown, X, UserMinus, Trash2 } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const UnsubscribeList = () => {
    const { user } = useAuth();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isAccountsPopupOpen, setIsAccountsPopupOpen] = useState(false);
    const [list, setList] = useState([]);
    const [loading, setLoading] = useState(false);
    
    const [formData, setFormData] = useState({
        number: '',
        account: ''
    });

    useEffect(() => {
        fetchList();
    }, [user]);

    const fetchList = async () => {
        if (!user?.token) return;
        setLoading(true);
        try {
            const res = await fetch(`${API_URL}/unsubscribe`, {
                headers: { 'Authorization': `Bearer ${user.token}` }
            });
            const data = await res.json();
            if (res.ok) setList(data);
        } catch (err) {
            console.error('Error fetching unsubscribe list:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = async () => {
        if (!formData.number) return alert('Please enter a number');
        
        try {
            const res = await fetch(`${API_URL}/unsubscribe`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${user.token}`
                },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                setFormData({ number: '', account: '' });
                setIsModalOpen(false);
                fetchList();
            } else {
                const data = await res.json();
                alert(data.message || 'Error adding number');
            }
        } catch (err) {
            console.error('Error adding number:', err);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Remove from unsubscribe list?')) return;
        try {
            const res = await fetch(`${API_URL}/unsubscribe/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${user.token}` }
            });
            if (res.ok) fetchList();
        } catch (err) {
            console.error('Error deleting number:', err);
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
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
                            <div>
                                <h1 style={{ fontSize: '2.5rem', fontWeight: '800', color: '#1E293B', marginBottom: '16px' }}>Manage Unsubscribe List</h1>
                                <p style={{ color: '#64748B', fontSize: '15px', maxWidth: '800px' }}>
                                    Protect your WhatsApp account by adding users who don't wish to receive messages to the unsubscribe list.
                                </p>
                            </div>
                            <div style={{ display: 'flex', gap: '12px', position: 'relative' }}>
                                <button style={actionButtonStyle} onClick={() => setIsAccountsPopupOpen(!isAccountsPopupOpen)}>
                                    <ListFilter size={18} /> Accounts
                                </button>

                                {isAccountsPopupOpen && (
                                    <div style={{
                                        position: 'absolute',
                                        top: '100%',
                                        right: '135px',
                                        marginTop: '8px',
                                        width: '320px',
                                        backgroundColor: '#FFFFFF',
                                        borderRadius: '12px',
                                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                                        border: '1px solid #F1F5F9',
                                        zIndex: 1000,
                                        overflow: 'hidden'
                                    }}>
                                        <div style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #F1F5F9' }}>
                                            <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#444B59' }}>Select Accounts</h3>
                                            <button
                                                onClick={() => setIsAccountsPopupOpen(false)}
                                                style={{
                                                    border: '1px solid #E2E8F0',
                                                    borderRadius: '20px',
                                                    padding: '4px 12px',
                                                    fontSize: '12px',
                                                    backgroundColor: '#FFFFFF',
                                                    color: '#444B59',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                Clear
                                            </button>
                                        </div>
                                        <div style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', gap: '12px', color: '#444B59', fontSize: '15px' }}>
                                            <input type="checkbox" style={{ width: '18px', height: '18px', cursor: 'pointer' }} />
                                            <span>All ({list.length})</span>
                                        </div>
                                        <div style={{ height: '120px' }}></div>
                                    </div>
                                )}

                                <button style={actionButtonStyle} onClick={() => setIsModalOpen(true)}>
                                    <PlusCircle size={18} /> Add Number
                                </button>
                            </div>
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
                                        <th style={{ ...tableHeaderStyle, width: '100px' }}>S. No</th>
                                        <th style={tableHeaderStyle}>Unsubscribed Number</th>
                                        <th style={tableHeaderStyle}>Account</th>
                                        <th style={{ ...tableHeaderStyle, textAlign: 'right' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr style={{ height: '200px' }}>
                                            <td colSpan="4" style={{ textAlign: 'center' }}>Loading...</td>
                                        </tr>
                                    ) : list.length > 0 ? (
                                        list.map((item, index) => (
                                            <tr key={item._id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                                                <td style={{ padding: '16px', color: '#64748B' }}>{index + 1}</td>
                                                <td style={{ padding: '16px', color: '#1E293B', fontWeight: '600' }}>{item.number}</td>
                                                <td style={{ padding: '16px', color: '#444B59' }}>{item.account || 'All Accounts'}</td>
                                                <td style={{ padding: '16px', textAlign: 'right' }}>
                                                    <button onClick={() => handleDelete(item._id)} style={{ border: 'none', background: 'transparent', color: '#EF4444', cursor: 'pointer' }}>
                                                        <Trash2 size={16} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr style={{ height: '300px' }}>
                                            <td colSpan="4" style={{ textAlign: 'center', color: '#94A3B8', fontSize: '16px', fontWeight: '500' }}>
                                                No Unsubscribed Numbers found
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
                                gap: '30px',
                                color: '#64748B',
                                fontSize: '14px'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span>Rows per page:</span>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
                                        <span style={{ fontWeight: '600', color: '#1E293B' }}>{list.length || 10}</span>
                                        <ChevronDown size={14} />
                                    </div>
                                </div>
                                <span style={{ minWidth: '60px', textAlign: 'center' }}>0–{list.length} of {list.length}</span>
                                <div style={{ display: 'flex', gap: '16px' }}>
                                    <button style={{ border: 'none', backgroundColor: 'transparent', color: '#CBD5E1', cursor: 'default' }}>
                                        <ChevronLeft size={20} />
                                    </button>
                                    <button style={{ border: 'none', backgroundColor: 'transparent', color: '#CBD5E1', cursor: 'default' }}>
                                        <ChevronRight size={20} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div style={modalOverlayStyle} onClick={() => setIsModalOpen(false)}>
                    <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', width: '550px', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
                        <div style={modalHeaderStyle}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                <div style={{ backgroundColor: 'rgba(255,255,255,0.2)', padding: '10px', borderRadius: '12px' }}>
                                    <UserMinus size={24} />
                                </div>
                                <div>
                                    <h2 style={{ fontSize: '20px', fontWeight: '700', margin: 0 }}>Add to Unsubscribe List</h2>
                                    <p style={{ fontSize: '13px', margin: '4px 0 0', opacity: 0.9 }}>Add numbers manually to skip while sending campaigns</p>
                                </div>
                            </div>
                            <X size={20} style={{ cursor: 'pointer' }} onClick={() => setIsModalOpen(false)} />
                        </div>

                        <div style={{ padding: '32px' }}>
                            <div style={{ marginBottom: '32px' }}>
                                <label style={{ display: 'block', fontSize: '15px', fontWeight: '700', color: '#1E293B', marginBottom: '12px' }}>
                                    Number to exclude from Campaigns *
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <input 
                                        type="text"
                                        placeholder="e.g. 919876543210"
                                        value={formData.number}
                                        onChange={e => setFormData({...formData, number: e.target.value})}
                                        style={{
                                            width: '100%',
                                            padding: '12px 16px',
                                            borderRadius: '10px',
                                            border: '1px solid #E2E8F0',
                                            fontSize: '15px',
                                            outline: 'none',
                                            backgroundColor: '#FFFFFF',
                                            color: '#1E293B'
                                        }}
                                    />
                                </div>
                            </div>

                            <div style={{ marginBottom: '32px' }}>
                                <label style={{ display: 'block', fontSize: '15px', fontWeight: '700', color: '#1E293B', marginBottom: '12px' }}>
                                    Select Your WhatsApp Account (Optional)
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <select 
                                        value={formData.account}
                                        onChange={e => setFormData({...formData, account: e.target.value})}
                                        style={{
                                            width: '100%',
                                            padding: '12px 16px',
                                            borderRadius: '10px',
                                            border: '1px solid #E2E8F0',
                                            fontSize: '15px',
                                            outline: 'none',
                                            appearance: 'none',
                                            backgroundColor: '#FFFFFF',
                                            color: formData.account ? '#1E293B' : '#64748B'
                                        }}
                                    >
                                        <option value="">All Accounts</option>
                                        <option value="Personal">Personal</option>
                                        <option value="Business">Business</option>
                                    </select>
                                    <ChevronDown size={18} style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8', pointerEvents: 'none' }} />
                                </div>
                            </div>

                            <ul style={{ padding: 0, margin: 0, listStyle: 'none', color: '#64748B', fontSize: '14px', lineHeight: '1.6' }}>
                                <li style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
                                    <span style={{ color: '#94A3B8' }}>•</span>
                                    <span>These numbers will be automatically excluded from all bulk messages sent from the selected account.</span>
                                </li>
                                <li style={{ display: 'flex', gap: '10px' }}>
                                    <span style={{ color: '#94A3B8' }}>•</span>
                                    <span>Helps reduce the chances of getting reported or blocked by recipients.</span>
                                </li>
                            </ul>
                        </div>

                        <div style={{ padding: '0 32px 32px', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                            <button 
                                onClick={() => setIsModalOpen(false)}
                                style={{
                                    padding: '12px 24px',
                                    borderRadius: '10px',
                                    border: '1px solid #E2E8F0',
                                    backgroundColor: '#FFFFFF',
                                    color: '#475569',
                                    fontWeight: '600',
                                    cursor: 'pointer'
                                }}
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={handleAdd}
                                style={{
                                    background: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%)',
                                    color: '#FFFFFF',
                                    border: 'none',
                                    padding: '12px 40px',
                                    borderRadius: '10px',
                                    fontWeight: '700',
                                    fontSize: '15px',
                                    cursor: 'pointer',
                                    boxShadow: '0 4px 6px -1px rgba(59, 130, 246, 0.3)'
                                }}
                            >
                                Add Number
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <Footer />
        </div>
    );
};

export default UnsubscribeList;

