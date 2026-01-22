import React from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { Save, ChevronDown } from 'lucide-react';

const Settings = () => {
    const inputContainerStyle = {
        marginBottom: '24px',
        display: 'flex',
        alignItems: 'center',
    };

    const labelStyle = {
        width: '240px',
        fontSize: '14px',
        fontWeight: '500',
        color: '#475569',
    };

    const inputStyle = {
        flex: 1,
        maxWidth: '500px',
        padding: '10px 16px',
        borderRadius: '8px',
        border: '1px solid #E2E8F0',
        fontSize: '14px',
        color: '#1E293B',
        backgroundColor: '#FFFFFF',
        outline: 'none',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
    };

    return (
        <div style={{ backgroundColor: '#FFFFFF', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Header />

            <div style={{ display: 'flex', flex: 1 }}>
                <Sidebar />

                <main style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
                    <div style={{ padding: '40px 60px' }}>
                        {/* Header Section */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '40px' }}>
                            <div>
                                <h1 style={{ fontSize: '2.5rem', fontWeight: '800', color: '#1E293B', marginBottom: '16px' }}>Settings</h1>
                                <p style={{ color: '#64748B', fontSize: '15px', maxWidth: '800px' }}>
                                    Set your preferences once and they'll be saved as your personalized settings — no need to update them again and again.
                                </p>
                            </div>
                            <button
                                onClick={() => alert('Settings saved successfully!')}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    padding: '10px 24px',
                                    borderRadius: '8px',
                                    fontSize: '14px',
                                    fontWeight: '600',
                                    cursor: 'pointer',
                                    backgroundColor: '#FFFFFF',
                                    border: '1px solid #E2E8F0',
                                    color: '#1E293B'
                                }}>
                                <Save size={18} /> Save
                            </button>
                        </div>

                        {/* Settings Form */}
                        <div style={{ maxWidth: '800px' }}>
                            {/* Whatsapp Number */}
                            <div style={inputContainerStyle}>
                                <label style={labelStyle}>Whatsapp Number</label>
                                <select
                                    style={{
                                        ...inputStyle,
                                        appearance: 'none',
                                        cursor: 'pointer',
                                        borderColor: '#3B82F6',
                                        boxShadow: '0 0 0 2px rgba(59, 130, 246, 0.1)'
                                    }}
                                >
                                    <option value="">+(undefined) undefined</option>
                                </select>
                            </div>

                            {/* Time Gap */}
                            <div style={inputContainerStyle}>
                                <label style={labelStyle}>Time Gap <span style={{ color: '#EF4444' }}>*</span></label>
                                <input
                                    type="text"
                                    defaultValue="30"
                                    style={{ ...inputStyle, display: 'block' }}
                                />
                            </div>

                            {/* Country Code Type */}
                            <div style={inputContainerStyle}>
                                <label style={labelStyle}>Country Code Type</label>
                                <select
                                    style={{
                                        ...inputStyle,
                                        appearance: 'none',
                                        cursor: 'pointer',
                                        borderColor: '#3B82F6', // Blue border for focus matching screenshot
                                        boxShadow: '0 0 0 2px rgba(59, 130, 246, 0.1)'
                                    }}
                                    defaultValue="without"
                                >
                                    <option value="without">Number without country code</option>
                                    <option value="contains">Phone Number contains Country Code</option>
                                </select>
                            </div>

                            {/* Unsubscribe Message */}
                            <div style={{ ...inputContainerStyle, alignItems: 'flex-start' }}>
                                <label style={{ ...labelStyle, marginTop: '12px' }}>Unsubscribe Message</label>
                                <textarea
                                    defaultValue="Reply UNSUBSCRIBE to stop future messages"
                                    style={{
                                        ...inputStyle,
                                        minHeight: '100px',
                                        resize: 'none',
                                        display: 'block',
                                        lineHeight: '1.5'
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </main>
            </div>

            <Footer />
        </div>
    );
};

export default Settings;
