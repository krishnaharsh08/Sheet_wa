import React from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';

const Guideline = () => {
    return (
        <div style={{ backgroundColor: '#FFFFFF', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Header />

            <div style={{ display: 'flex', flex: 1 }}>
                <Sidebar />

                <main style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
                    <div style={{ padding: '40px 60px' }}>
                        <h1 style={{ fontSize: '2.5rem', fontWeight: '800', color: '#1E293B', marginBottom: '16px' }}>Guidelines</h1>
                        <p style={{ color: '#64748B', fontSize: '15px' }}>
                            View our usage guidelines and best practices here.
                        </p>

                        <div style={{
                            marginTop: '40px',
                            padding: '100px',
                            border: '1px dashed #E2E8F0',
                            borderRadius: '12px',
                            textAlign: 'center',
                            color: '#94A3B8'
                        }}>
                            Guideline content coming soon...
                        </div>
                    </div>
                </main>
            </div>

            <Footer />
        </div>
    );
};

export default Guideline;
