import React from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';

const Support = () => {
    return (
        <div style={{ backgroundColor: '#FFFFFF', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Header />

            <div style={{ display: 'flex', flex: 1 }}>
                <Sidebar />

                <main style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
                    <div style={{ padding: '60px 80px', maxWidth: '1000px', margin: '0 auto' }}>
                        <h1 style={{
                            fontSize: '3rem',
                            fontWeight: '800',
                            color: '#444B59',
                            textAlign: 'center',
                            marginBottom: '48px'
                        }}>
                            Customer Support
                        </h1>

                        <div style={{ color: '#64748B', fontSize: '18px', lineHeight: '1.8', marginBottom: '40px' }}>
                            <p style={{ marginBottom: '32px' }}>
                                At SheetWA, we value your satisfaction, and our support team is dedicated to ensuring that you have a pleasant experience with us. We look forward to assisting you and addressing any concerns you may have. Your feedback is crucial to us as we continuously strive to improve our services to meet your needs. Thank you for choosing SheetWA, and we are here to support you every step of the way.
                            </p>

                            <p style={{ marginBottom: '48px' }}>
                                We are committed to providing the best customer support and assistance to ensure your experience with our products and services is seamless and satisfying. If you have any queries, concerns, or need assistance with any aspect of our website, please refer to the following support options:
                            </p>

                            <h2 style={{ fontSize: '24px', fontWeight: '800', color: '#444B59', marginBottom: '24px' }}>
                                WhatsApp Support:
                            </h2>

                            <p>
                                Prefer a direct conversation? <a href="https://wa.me/yournumber" target="_blank" rel="noopener noreferrer" style={{ color: '#3B82F6', textDecoration: 'none', fontWeight: '600' }}>You can reach us on WhatsApp</a>. Our support team is ready to assist you, ensuring a swift resolution.
                            </p>
                        </div>
                    </div>
                </main>
            </div>

            <Footer />
        </div>
    );
};

export default Support;
