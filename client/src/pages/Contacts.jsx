import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import {
    Users, UserPlus, Trash2, CloudUpload,
    Plus, ChevronLeft, ChevronRight, ChevronDown
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const Contacts = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [view, setView] = useState('list'); // 'list' or 'add'
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedContacts, setSelectedContacts] = useState([]);

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        countryCode: '',
        phone: '',
        email: ''
    });

    useEffect(() => {
        if (view === 'list') {
            fetchContacts();
        }
    }, [view]);

    const fetchContacts = async () => {
        if (!user?.token) return;
        setLoading(true);
        try {
            const res = await fetch(`${API_URL}/contacts`, {
                headers: {
                    'Authorization': `Bearer ${user.token}`
                }
            });
            const data = await res.json();
            if (res.ok) {
                setContacts(data);
            }
        } catch (error) {
            console.error('Error fetching contacts:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveContact = async () => {
        if (!formData.firstName || !formData.countryCode || !formData.phone) {
            alert('Please fill all required fields');
            return;
        }

        try {
            const res = await fetch(`${API_URL}/contacts`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${user.token}`
                },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                alert('Contact saved successfully!');
                setFormData({ firstName: '', lastName: '', countryCode: '', phone: '', email: '' });
                setView('list');
                fetchContacts(); // Refresh list
            } else {
                const data = await res.json();
                alert(`Error: ${data.message || 'Failed to save contact'}`);
            }
        } catch (error) {
            console.error('Error saving contact:', error);
            alert('Error saving contact. Please try again.');
        }
    };

    const handleDeleteSelected = async () => {
        if (selectedContacts.length === 0) {
            alert('Select contacts to delete.');
            return;
        }

        if (window.confirm(`Are you sure you want to delete ${selectedContacts.length} contacts?`)) {
            try {
                // Delete sequentially or via parallel requests
                await Promise.all(selectedContacts.map(id => fetch(`${API_URL}/contacts/${id}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${user.token}`
                    }
                })));
                
                alert('Contacts deleted successfully!');
                setSelectedContacts([]);
                fetchContacts();
            } catch (err) {
                console.error('Error deleting contacts:', err);
                alert('Error deleting some contacts.');
            }
        }
    };
    
    const deleteSingleContact = async (id) => {
        if (window.confirm('Delete this contact?')) {
            try {
                await fetch(`${API_URL}/contacts/${id}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${user.token}` }
                });
                fetchContacts();
            } catch (err) {
                console.error('Error deleting contact', err);
            }
        }
    };

    const handleSelectContact = (id) => {
        if (selectedContacts.includes(id)) {
            setSelectedContacts(selectedContacts.filter(cId => cId !== id));
        } else {
            setSelectedContacts([...selectedContacts, id]);
        }
    };

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedContacts(contacts.map(c => c._id));
        } else {
            setSelectedContacts([]);
        }
    };

    const tableHeaderStyle = {
        textAlign: 'left',
        padding: '20px 16px',
        fontSize: '14px',
        fontWeight: '500',
        color: '#475569',
        borderBottom: '1px solid #F1F5F9'
    };

    const iconButtonStyle = {
        padding: '8px',
        borderRadius: '8px',
        border: '1px solid #E2E8F0',
        backgroundColor: '#FFFFFF',
        color: '#64748B',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.2s'
    };

    const inputStyle = {
        width: '100%',
        padding: '10px 12px',
        borderRadius: '6px',
        border: '1px solid #E2E8F0',
        fontSize: '14px',
        color: '#1E293B',
        outline: 'none'
    };

    return (
        <div style={{ backgroundColor: '#FFFFFF', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Header />

            <div style={{ display: 'flex', flex: 1 }}>
                <Sidebar />

                <main style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
                    <div style={{ padding: '40px 60px' }}>
                        {view === 'list' ? (
                            <>
                                {/* Header Section */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
                                    <div>
                                        <h1 style={{ fontSize: '2.5rem', fontWeight: '800', color: '#1E293B', marginBottom: '12px' }}>Manage Saved Contacts</h1>
                                        <p style={{ color: '#64748B', fontSize: '15px' }}>Manage your contacts here.</p>
                                    </div>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <button style={iconButtonStyle} title="Upload Contacts" onClick={() => navigate('/bulk-upload')}>
                                            <Users size={20} />
                                        </button>
                                        <button style={iconButtonStyle} title="Add Contact" onClick={() => setView('add')}>
                                            <UserPlus size={20} />
                                        </button>
                                        <button style={iconButtonStyle} title="Delete Selected" onClick={handleDeleteSelected}>
                                            <Trash2 size={20} />
                                        </button>
                                    </div>
                                </div>

                                {/* Table Card */}
                                <div style={{
                                    border: '1px solid #F1F5F9',
                                    borderRadius: '12px',
                                    overflow: 'hidden',
                                    backgroundColor: '#FFFFFF'
                                }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                        <thead>
                                            <tr style={{ backgroundColor: '#FFFFFF' }}>
                                                <th style={{ ...tableHeaderStyle, width: '60px', textAlign: 'center' }}>
                                                    <input 
                                                        type="checkbox" 
                                                        style={{ width: '18px', height: '18px', cursor: 'pointer' }} 
                                                        checked={contacts.length > 0 && selectedContacts.length === contacts.length}
                                                        onChange={handleSelectAll}
                                                    />
                                                </th>
                                                <th style={tableHeaderStyle}>Row No</th>
                                                <th style={tableHeaderStyle}>Full Name</th>
                                                <th style={tableHeaderStyle}>Phone</th>
                                                <th style={tableHeaderStyle}>Email</th>
                                                <th style={{ ...tableHeaderStyle, textAlign: 'right' }}>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {loading ? (
                                                <tr style={{ height: '400px' }}>
                                                    <td colSpan="6" style={{ textAlign: 'center' }}>Loading contacts...</td>
                                                </tr>
                                            ) : contacts.length > 0 ? (
                                                contacts.map((contact, index) => (
                                                    <tr key={contact._id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                                                        <td style={{ padding: '16px', textAlign: 'center' }}>
                                                            <input 
                                                                type="checkbox" 
                                                                style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                                                                checked={selectedContacts.includes(contact._id)}
                                                                onChange={() => handleSelectContact(contact._id)}
                                                            />
                                                        </td>
                                                        <td style={{ padding: '16px', color: '#334155', fontSize: '14px' }}>{index + 1}</td>
                                                        <td style={{ padding: '16px', color: '#1E293B', fontWeight: '500', fontSize: '14px' }}>
                                                            {contact.firstName} {contact.lastName}
                                                        </td>
                                                        <td style={{ padding: '16px', color: '#334155', fontSize: '14px' }}>
                                                            +{contact.countryCode} {contact.phone}
                                                        </td>
                                                        <td style={{ padding: '16px', color: '#64748B', fontSize: '14px' }}>
                                                            {contact.email || '-'}
                                                        </td>
                                                        <td style={{ padding: '16px', textAlign: 'right' }}>
                                                            <button 
                                                                onClick={() => deleteSingleContact(contact._id)}
                                                                style={{ border: 'none', background: 'transparent', color: '#EF4444', cursor: 'pointer' }}>
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr style={{ height: '400px' }}>
                                                    <td colSpan="6" style={{ textAlign: 'center' }}>
                                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
                                                            <div style={{
                                                                width: '64px',
                                                                height: '64px',
                                                                backgroundColor: '#3B82F6',
                                                                borderRadius: '50%',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                color: '#FFFFFF'
                                                            }}>
                                                                <CloudUpload size={32} />
                                                            </div>
                                                            <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#334155', margin: 0 }}>You haven't uploaded any contacts yet.</h3>
                                                            <p style={{ color: '#64748B', fontSize: '14px', margin: 0 }}>
                                                                Upload once — no need to re-upload every time you send messages.
                                                            </p>
                                                            <div style={{ display: 'flex', gap: '16px' }}>
                                                                <button
                                                                    onClick={() => navigate('/bulk-upload')}
                                                                    style={{
                                                                        backgroundColor: '#3B82F6',
                                                                        color: '#FFFFFF',
                                                                        border: 'none',
                                                                        borderRadius: '8px',
                                                                        padding: '12px 24px',
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        gap: '10px',
                                                                        fontWeight: '600',
                                                                        fontSize: '15px',
                                                                        cursor: 'pointer',
                                                                        marginTop: '8px',
                                                                        boxShadow: '0 4px 6px -1px rgba(59, 130, 246, 0.3)'
                                                                    }}>
                                                                    <CloudUpload size={18} /> Upload Contacts
                                                                </button>
                                                                <button
                                                                    onClick={() => setView('add')}
                                                                    style={{
                                                                        backgroundColor: '#FFFFFF',
                                                                        color: '#3B82F6',
                                                                        border: '1px solid #3B82F6',
                                                                        borderRadius: '8px',
                                                                        padding: '12px 24px',
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        gap: '10px',
                                                                        fontWeight: '600',
                                                                        fontSize: '15px',
                                                                        cursor: 'pointer',
                                                                        marginTop: '8px'
                                                                    }}>
                                                                    <Plus size={18} /> Add Manually
                                                                </button>
                                                            </div>
                                                        </div>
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
                                                <span style={{ fontWeight: '600', color: '#1E293B' }}>{contacts.length || 20}</span>
                                            </div>
                                        </div>
                                        <span style={{ minWidth: '60px', textAlign: 'center' }}>0–{contacts.length} of {contacts.length}</span>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div>
                                <h1 style={{ fontSize: '2rem', fontWeight: '700', color: '#1E293B', marginBottom: '40px', borderBottom: '1px solid #F1F5F9', paddingBottom: '20px' }}>Add New Contact</h1>

                                <div style={{ maxWidth: '800px' }}>
                                    <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#334155', marginBottom: '24px' }}>Common Fields</h3>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                        {/* Field row: Name */}
                                        <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                                            <div style={{ width: '200px', paddingTop: '10px' }}>
                                                <span style={{ fontSize: '14px', color: '#334155' }}>Name <span style={{ color: '#3B82F6' }}>(Required)</span></span>
                                            </div>
                                            <div style={{ flex: 1, display: 'flex', gap: '16px' }}>
                                                <input 
                                                    type="text" 
                                                    placeholder="First Name" 
                                                    style={inputStyle} 
                                                    value={formData.firstName}
                                                    onChange={e => setFormData({...formData, firstName: e.target.value})}
                                                />
                                                <input 
                                                    type="text" 
                                                    placeholder="Last Name" 
                                                    style={inputStyle} 
                                                    value={formData.lastName}
                                                    onChange={e => setFormData({...formData, lastName: e.target.value})}
                                                />
                                            </div>
                                        </div>

                                        {/* Field row: Country Code */}
                                        <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                                            <div style={{ width: '200px', paddingTop: '10px' }}>
                                                <span style={{ fontSize: '14px', color: '#334155' }}>Country Code <span style={{ color: '#3B82F6' }}>(Required)</span></span>
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <select 
                                                    style={inputStyle}
                                                    value={formData.countryCode}
                                                    onChange={e => setFormData({...formData, countryCode: e.target.value})}
                                                >
                                                    <option value="">Select Country Code</option>
                                                    <option value="91">India (+91)</option>
                                                    <option value="1">USA (+1)</option>
                                                    <option value="44">UK (+44)</option>
                                                </select>
                                            </div>
                                        </div>

                                        {/* Field row: Phone */}
                                        <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                                            <div style={{ width: '200px', paddingTop: '10px' }}>
                                                <span style={{ fontSize: '14px', color: '#334155' }}>Phone Number <span style={{ color: '#3B82F6' }}>(Required)</span></span>
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <input 
                                                    type="text" 
                                                    style={inputStyle} 
                                                    value={formData.phone}
                                                    onChange={e => setFormData({...formData, phone: e.target.value})}
                                                    placeholder="1234567890"
                                                />
                                            </div>
                                        </div>

                                        {/* Field row: Email */}
                                        <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                                            <div style={{ width: '200px', paddingTop: '10px' }}>
                                                <span style={{ fontSize: '14px', color: '#334155' }}>Email</span>
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <input 
                                                    type="email" 
                                                    style={inputStyle} 
                                                    value={formData.email}
                                                    onChange={e => setFormData({...formData, email: e.target.value})}
                                                    placeholder="john@example.com"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div style={{ marginTop: '48px', display: 'flex', gap: '16px' }}>
                                        <button
                                            onClick={() => setView('list')}
                                            style={{
                                                padding: '10px 24px',
                                                borderRadius: '6px',
                                                border: '1px solid #FCA5A5',
                                                color: '#EF4444',
                                                backgroundColor: '#FFFFFF',
                                                fontSize: '14px',
                                                fontWeight: '600',
                                                cursor: 'pointer',
                                                textTransform: 'uppercase'
                                            }}>
                                            Cancel
                                        </button>
                                        <button
                                            onClick={handleSaveContact}
                                            style={{
                                                padding: '10px 32px',
                                                borderRadius: '6px',
                                                border: 'none',
                                                color: '#FFFFFF',
                                                backgroundColor: '#3B82F6',
                                                fontSize: '14px',
                                                fontWeight: '600',
                                                cursor: 'pointer',
                                                textTransform: 'uppercase'
                                            }}>
                                            Save
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </main>
            </div>

            <Footer />
        </div>
    );
};

export default Contacts;
