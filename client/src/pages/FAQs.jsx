import React, { useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

const FAQItem = ({ question, answer }) => {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <div style={{
            marginBottom: '16px',
            borderRadius: '12px',
            border: isOpen ? '1px solid #E2E8F0' : '1px solid #F1F5F9',
            overflow: 'hidden',
            backgroundColor: '#FFFFFF',
            transition: 'all 0.2s ease',
            boxShadow: isOpen ? '0 10px 15px -3px rgba(0, 0, 0, 0.05)' : 'none'
        }}>
            <div
                style={{
                    padding: '24px 32px',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    backgroundColor: isOpen ? '#F8FAFC' : '#FFFFFF',
                    borderBottom: isOpen ? '1px solid #E2E8F0' : 'none'
                }}
                onClick={() => setIsOpen(!isOpen)}
            >
                <h2 style={{ fontSize: '18px', fontWeight: '800', color: '#1E293B', margin: 0 }}>{question}</h2>
                {isOpen ? <ChevronUp size={20} color="#64748B" /> : <ChevronDown size={20} color="#64748B" />}
            </div>
            {isOpen && (
                <div style={{
                    padding: '32px',
                    color: '#444B59',
                    lineHeight: '1.8',
                    fontSize: '17px',
                    backgroundColor: '#FFFFFF'
                }}>
                    {answer}
                </div>
            )}
        </div>
    );
};

const FAQs = () => {
    const faqs = [
        {
            question: "What is SheetWA?",
            answer: "SheetWA is a tool that allows you to send personalized bulk WhatsApp messages directly from Google Sheets, Excel, or CSV in just a few clicks. It helps small businesses, marketers, and individuals save time and effort in customer communication."
        },
        {
            question: "Will the messages be sent from my number?",
            answer: "Yes, all messages are sent through your own WhatsApp account. You connect your device using our extension, giving you full control over your sender identity."
        },
        {
            question: "Can I send messages to numbers that are not saved in my contacts?",
            answer: "Absolutely! SheetWA allows you to reach any valid WhatsApp number directly from your spreadsheet data, without the need to add them to your phone book first."
        },
        {
            question: "Can I attach images, PDFs, or other media to my messages?",
            answer: "Yes, SheetWA supports media attachments including images, PDF documents, videos, and audio files to make your communication more engaging."
        },
        {
            question: "How many messages can I send at once using SheetWA?",
            answer: "While we don't impose strict limits, we recommend following WhatsApp's anti-spam guidelines to maintain account safety. You can process thousands of messages in a single campaign session."
        },
        {
            question: "Does SheetWA support message personalization?",
            answer: "Yes! You can use dynamic variables from your sheets (like name, order ID, or custom fields) to ensure every recipient gets a message tailored specifically to them."
        },
        {
            question: "Can I create and save message templates in SheetWA?",
            answer: "Yes, you can save your most frequently used messages as templates, making it incredibly fast to launch recurring campaigns or responses."
        },
        {
            question: "Can I send messages in different languages?",
            answer: "SheetWA fully supports UTF-8 encoding, allowing you to send messages in any language including Hindi, Arabic, Spanish, Chinese, and more."
        },
        {
            question: "Is there a risk of getting my WhatsApp number banned?",
            answer: "Sending bulk messages carries inherent risks. However, SheetWA includes smart delays and human-like sending patterns to minimize these risks and keep your account safe."
        },
        {
            question: "One license is valid for one number?",
            answer: "Yes, each license is tied to a single WhatsApp account to ensure optimal performance and security for your messaging operations."
        }
    ];

    return (
        <div style={{ backgroundColor: '#FFFFFF', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Header />

            <main style={{ flex: 1, padding: '100px 24px' }}>
                <div style={{ maxWidth: '900px', margin: '0 auto' }}>
                    <div style={{ textAlign: 'center', marginBottom: '80px' }}>
                        <h1 style={{
                            fontSize: '4.5rem',
                            fontWeight: '800',
                            color: '#444B59',
                            marginBottom: '16px',
                            letterSpacing: '-0.02em'
                        }}>
                            Frequently Asked Questions
                        </h1>
                        <p style={{ fontSize: '24px', color: '#64748B', fontWeight: '500' }}>
                            Common Questions, Clear Answers
                        </p>
                    </div>

                    <div style={{ marginBottom: '80px' }}>
                        {faqs.map((faq, index) => (
                            <FAQItem key={index} question={faq.question} answer={faq.answer} />
                        ))}
                    </div>

                    <div style={{ textAlign: 'center', padding: '60px', backgroundColor: '#F8FAFC', borderRadius: '32px', border: '1px solid #F1F5F9' }}>
                        <HelpCircle size={48} color="#3B82F6" style={{ marginBottom: '24px' }} />
                        <h3 style={{ fontSize: '28px', fontWeight: '800', color: '#1E293B', marginBottom: '16px' }}>Still have questions?</h3>
                        <p style={{ color: '#64748B', fontSize: '18px', maxWidth: '500px', margin: '0 auto 32px auto', lineHeight: '1.6' }}>
                            Can't find the answer you're looking for? Reach out to our dedicated support team for help.
                        </p>
                        <button style={{
                            backgroundColor: '#3B82F6',
                            color: '#FFFFFF',
                            padding: '16px 40px',
                            borderRadius: '50px',
                            fontSize: '18px',
                            fontWeight: '700',
                            border: 'none',
                            cursor: 'pointer',
                            boxShadow: '0 10px 15px -3px rgba(59, 130, 246, 0.3)',
                            transition: 'transform 0.2s'
                        }} onMouseEnter={e => e.target.style.transform = 'scale(1.05)'} onMouseLeave={e => e.target.style.transform = 'scale(1)'}>
                            Chat with Support
                        </button>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default FAQs;
