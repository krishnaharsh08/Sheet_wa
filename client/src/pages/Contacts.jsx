import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import {
    Users, UserPlus, Trash2, CloudUpload,
    Plus, ChevronLeft, ChevronRight, ChevronDown
} from 'lucide-react';

const Contacts = () => {
    const navigate = useNavigate();
    const [view, setView] = useState('list'); // 'list' or 'add'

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

    const labelStyle = {
        fontSize: '14px',
        fontWeight: '500',
        color: '#334155',
        marginBottom: '8px'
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
                                        <button style={iconButtonStyle} title="Delete Selected" onClick={() => alert('Select contacts to delete.')}>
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
                                                    <input type="checkbox" style={{ width: '18px', height: '18px', cursor: 'pointer' }} />
                                                </th>
                                                <th style={tableHeaderStyle}>Row No</th>
                                                <th style={tableHeaderStyle}>Full Name</th>
                                                <th style={tableHeaderStyle}>Phone</th>
                                                <th style={tableHeaderStyle}>Email</th>
                                                <th style={{ ...tableHeaderStyle, textAlign: 'right' }}>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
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
                                                            <Plus size={18} /> Upload Contacts
                                                        </button>
                                                    </div>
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
                                        gap: '30px',
                                        color: '#64748B',
                                        fontSize: '14px'
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <span>Rows per page:</span>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
                                                <span style={{ fontWeight: '600', color: '#1E293B' }}>20</span>
                                                <ChevronDown size={14} />
                                            </div>
                                        </div>
                                        <span style={{ minWidth: '60px', textAlign: 'center' }}>0–0 of 0</span>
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
                                                <input type="text" placeholder="First Name" style={inputStyle} />
                                                <input type="text" placeholder="Last Name" style={inputStyle} />
                                            </div>
                                        </div>

                                        {/* Field row: Country Code */}
                                        <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                                            <div style={{ width: '200px', paddingTop: '10px' }}>
                                                <span style={{ fontSize: '14px', color: '#334155' }}>Country Code <span style={{ color: '#3B82F6' }}>(Required)</span></span>
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <select style={inputStyle}>
                                                    <option value="">Select Country Code</option>
                                                    <option value="91">India (+91)</option>
                                                    <option value="1">USA (+1)</option>
                                                </select>
                                            </div>
                                        </div>

                                        {/* Field row: Phone */}
                                        <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                                            <div style={{ width: '200px', paddingTop: '10px' }}>
                                                <span style={{ fontSize: '14px', color: '#334155' }}>Phone Number <span style={{ color: '#3B82F6' }}>(Required)</span></span>
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <input type="text" style={inputStyle} />
                                            </div>
                                        </div>

                                        {/* Field row: Email */}
                                        <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                                            <div style={{ width: '200px', paddingTop: '10px' }}>
                                                <span style={{ fontSize: '14px', color: '#334155' }}>Email</span>
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <input type="email" style={inputStyle} />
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
                                            onClick={() => {
                                                alert('Contact saved successfully!');
                                                setView('list');
                                            }}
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
