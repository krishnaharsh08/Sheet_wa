import React, { useState } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { Plus, Bold, Italic, Type, ListOrdered, List, Type as TypeIcon } from 'lucide-react';

const Templates = () => {
    const [view, setView] = useState('list'); // 'list' or 'create'

    const inputStyle = {
        width: '100%',
        padding: '12px 16px',
        borderRadius: '8px',
        border: '1px solid #E2E8F0',
        fontSize: '15px',
        color: '#1E293B',
        outline: 'none',
        backgroundColor: '#FFFFFF'
    };

    const labelStyle = {
        display: 'block',
        fontSize: '15px',
        fontWeight: '700',
        color: '#334155',
        marginBottom: '12px'
    };

    const toolbarIconStyle = {
        cursor: 'pointer',
        color: '#64748B',
        padding: '6px',
        borderRadius: '4px',
        transition: 'all 0.2s',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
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
                                        <h1 style={{ fontSize: '2.5rem', fontWeight: '800', color: '#1E293B', marginBottom: '16px' }}>Message Templates</h1>
                                        <p style={{ color: '#64748B', fontSize: '15px' }}>
                                            You can easily manage, create, and update all of your message templates here
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => setView('create')}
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
                                        <Plus size={18} /> Add Template
                                    </button>
                                </div>

                                {/* Empty State Box */}
                                <div style={{
                                    width: '320px',
                                    height: '240px',
                                    border: '1px dashed #CBD5E1',
                                    borderRadius: '8px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#94A3B8',
                                    fontSize: '16px',
                                    fontWeight: '500'
                                }}>
                                    No Template Found
                                </div>
                            </>
                        ) : (
                            <div style={{ maxWidth: '850px' }}>
                                <h1 style={{ fontSize: '2.5rem', fontWeight: '800', color: '#444B59', marginBottom: '40px' }}>Create Template</h1>

                                <div style={{ marginBottom: '32px' }}>
                                    <label style={labelStyle}>Template Name</label>
                                    <input type="text" style={inputStyle} />
                                </div>

                                <div style={{ marginBottom: '40px' }}>
                                    <label style={labelStyle}>Message</label>
                                    <div style={{
                                        border: '1px solid #E2E8F0',
                                        borderRadius: '8px',
                                        overflow: 'hidden'
                                    }}>
                                        {/* Toolbar */}
                                        <div style={{
                                            padding: '12px 20px',
                                            borderBottom: '1px solid #F1F5F9',
                                            display: 'flex',
                                            gap: '8px',
                                            alignItems: 'center',
                                            backgroundColor: '#FFFFFF'
                                        }}>
                                            <div style={toolbarIconStyle}><Bold size={18} strokeWidth={3} /></div>
                                            <div style={toolbarIconStyle}><Italic size={18} strokeWidth={3} /></div>
                                            <div style={toolbarIconStyle}><Type size={18} strokeWidth={3} /></div>
                                            <div style={toolbarIconStyle}><ListOrdered size={18} /></div>
                                            <div style={toolbarIconStyle}><List size={18} /></div>
                                            <div style={{ ...toolbarIconStyle, fontSize: '18px', fontWeight: '900', color: '#64748B' }}>M</div>
                                        </div>
                                        {/* Textarea Area */}
                                        <textarea
                                            placeholder="Write your message..."
                                            style={{
                                                width: '100%',
                                                height: '240px',
                                                padding: '20px',
                                                border: 'none',
                                                fontSize: '16px',
                                                color: '#1E293B',
                                                outline: 'none',
                                                resize: 'none',
                                                backgroundColor: '#FFFFFF'
                                            }}
                                        />
                                    </div>
                                </div>

                                <div style={{ display: 'flex', gap: '16px' }}>
                                    <button
                                        onClick={() => setView('list')}
                                        style={{
                                            padding: '10px 24px',
                                            borderRadius: '6px',
                                            border: '1px solid #3B82F6',
                                            backgroundColor: '#FFFFFF',
                                            color: '#3B82F6',
                                            fontSize: '14px',
                                            fontWeight: '600',
                                            cursor: 'pointer',
                                            textTransform: 'uppercase'
                                        }}>
                                        Back
                                    </button>
                                    <button
                                        disabled
                                        style={{
                                            padding: '10px 32px',
                                            borderRadius: '6px',
                                            border: 'none',
                                            backgroundColor: '#E2E8F0',
                                            color: '#94A3B8',
                                            fontSize: '14px',
                                            fontWeight: '600',
                                            cursor: 'not-allowed',
                                            textTransform: 'uppercase'
                                        }}>
                                        Save
                                    </button>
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

export default Templates;
