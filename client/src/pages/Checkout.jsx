import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { CheckCircle, CreditCard, Lock } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { apiFetch } from '../utils/api';

// Must match the price table in server/controllers/paymentController.js (the server is the source of truth)
const PLANS = {
    basic: { name: 'Basic', perMonth: { 1: 499, 12: 449, 24: 399 } },
    pro: { name: 'Pro', perMonth: { 1: 999, 12: 899, 24: 799 } },
};

const inputStyle = {
    width: '100%', padding: '12px 14px', borderRadius: '8px',
    border: '1px solid #E2E8F0', fontSize: '15px', boxSizing: 'border-box',
};

const Checkout = () => {
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const planKey = PLANS[params.get('plan')] ? params.get('plan') : 'basic';
    const monthsParam = Number(params.get('months'));
    const months = [1, 12, 24].includes(monthsParam) ? monthsParam : 1;
    const plan = PLANS[planKey];
    const total = plan.perMonth[months] * months;

    const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
    const [paying, setPaying] = useState(false);
    const [error, setError] = useState('');
    const [receipt, setReceipt] = useState(null);

    const handlePay = async (e) => {
        e.preventDefault();
        setPaying(true);
        setError('');
        try {
            const data = await apiFetch('/payments/checkout', {
                method: 'POST',
                body: JSON.stringify({ plan: planKey, months, cardNumber }),
            });
            setReceipt(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setPaying(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#F8FAFC' }}>
            <Header />
            <main style={{ flex: 1, display: 'flex', justifyContent: 'center', padding: '48px 16px' }}>
                <div style={{ width: '100%', maxWidth: '460px', backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '32px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)', alignSelf: 'flex-start' }}>
                    {receipt ? (
                        <div style={{ textAlign: 'center' }}>
                            <CheckCircle size={56} color="#10B981" />
                            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '16px 0 8px' }}>Payment successful</h1>
                            <p style={{ color: '#64748B', marginBottom: '4px' }}>{receipt.message}</p>
                            <p style={{ color: '#64748B', fontSize: '14px' }}>Transaction {receipt.payment.transactionId}</p>
                            <p style={{ color: '#64748B', fontSize: '14px', marginBottom: '24px' }}>
                                Valid until {new Date(receipt.planExpiresAt).toLocaleDateString()}
                            </p>
                            <button onClick={() => navigate('/dashboard')} style={{ backgroundColor: '#3B82F6', color: '#fff', border: 'none', borderRadius: '8px', padding: '12px 24px', fontWeight: 700, cursor: 'pointer' }}>
                                Go to dashboard
                            </button>
                        </div>
                    ) : (
                        <form onSubmit={handlePay}>
                            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '4px' }}>Checkout</h1>
                            <div style={{ backgroundColor: '#FEF3C7', color: '#92400E', borderRadius: '8px', padding: '10px 12px', fontSize: '13px', margin: '12px 0 20px' }}>
                                Test mode: no real money is charged. Use any card number; 4000 0000 0000 0002 simulates a decline.
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 0', borderTop: '1px solid #F1F5F9', borderBottom: '1px solid #F1F5F9', marginBottom: '20px' }}>
                                <span>{plan.name} plan, {months} month{months > 1 ? 's' : ''}</span>
                                <strong>₹{total}</strong>
                            </div>

                            <label htmlFor="card" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', fontWeight: 600, marginBottom: '8px' }}>
                                <CreditCard size={16} /> Card number
                            </label>
                            <input id="card" style={inputStyle} value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} inputMode="numeric" autoComplete="off" required />

                            {error && <p role="alert" style={{ color: '#DC2626', fontSize: '14px', marginTop: '12px' }}>{error}</p>}

                            <button type="submit" disabled={paying} style={{ width: '100%', marginTop: '20px', backgroundColor: '#3B82F6', color: '#fff', border: 'none', borderRadius: '8px', padding: '14px', fontWeight: 700, fontSize: '15px', cursor: paying ? 'default' : 'pointer', opacity: paying ? 0.7 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                <Lock size={16} /> {paying ? 'Processing…' : `Pay ₹${total}`}
                            </button>
                            <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '14px' }}>
                                <Link to="/pricing" style={{ color: '#64748B' }}>Back to pricing</Link>
                            </p>
                        </form>
                    )}
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default Checkout;
