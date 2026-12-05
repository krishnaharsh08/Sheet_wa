import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const RESEND_SECONDS = 60;

const Login = () => {
    // 'password' = normal login, 'otp-email' = ask for email, 'otp-code' = enter the emailed code
    const [mode, setMode] = useState('password');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [error, setError] = useState('');
    const [info, setInfo] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [cooldown, setCooldown] = useState(0);
    const { login, requestOtp, loginWithOtp } = useAuth();
    const navigate = useNavigate();

    // If a request takes long, the free server is probably waking up from sleep
    const [slow, setSlow] = useState(false);
    useEffect(() => {
        if (!isSubmitting) {
            setSlow(false);
            return undefined;
        }
        const t = setTimeout(() => setSlow(true), 4000);
        return () => clearTimeout(t);
    }, [isSubmitting]);

    useEffect(() => {
        if (cooldown <= 0) return undefined;
        const t = setTimeout(() => setCooldown(cooldown - 1), 1000);
        return () => clearTimeout(t);
    }, [cooldown]);

    const switchMode = (next) => {
        setMode(next);
        setError('');
        setInfo('');
        setOtp('');
        setNewPassword('');
    };

    const handlePasswordLogin = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError('');

        const result = await login(email, password);

        if (result.success) {
            navigate('/dashboard');
        } else {
            setError(result.message);
        }
        setIsSubmitting(false);
    };

    const sendCode = async (e) => {
        if (e) e.preventDefault();
        setIsSubmitting(true);
        setError('');
        setInfo('');

        const result = await requestOtp(email);
        if (result.success) {
            setMode('otp-code');
            setInfo(`If an account exists for ${email}, we have emailed a 6-digit code. It expires in 10 minutes.`);
            setCooldown(RESEND_SECONDS);
        } else {
            setError(result.message);
        }
        setIsSubmitting(false);
    };

    const verifyCode = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError('');

        const result = await loginWithOtp(email, otp, newPassword);
        if (result.success) {
            navigate('/dashboard');
        } else {
            setError(result.message);
        }
        setIsSubmitting(false);
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: '#F8FAFC' }}>
            <div className="card w-full" style={{ maxWidth: '400px', padding: '2rem' }}>
                <div className="text-center mb-8">
                    <div style={{ width: '40px', height: '40px', backgroundColor: 'var(--primary)', borderRadius: '8px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold', fontSize: '1.2rem', marginBottom: '1rem' }}>S</div>
                    <h2 className="text-2xl font-bold">{mode === 'password' ? 'Welcome Back' : 'Sign in with a code'}</h2>
                    <p className="text-gray text-sm mt-2">
                        {mode === 'password' && 'Sign in to your SheetWA account'}
                        {mode === 'otp-email' && 'Forgot your password? We will email you a one-time code.'}
                        {mode === 'otp-code' && 'Enter the 6-digit code from your email.'}
                    </p>
                </div>

                {error && (
                    <div role="alert" className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-md border border-red-100 flex items-center gap-2">
                        {error}
                    </div>
                )}
                {slow && (
                    <div role="status" className="mb-4 p-3 text-sm rounded-md" style={{ backgroundColor: '#FFFBEB', color: '#92400E', border: '1px solid #FDE68A' }}>
                        Waking up the server, this can take up to a minute. Please wait…
                    </div>
                )}
                {info && (
                    <div role="status" className="mb-4 p-3 text-sm rounded-md" style={{ backgroundColor: '#ECFDF5', color: '#065F46', border: '1px solid #A7F3D0' }}>
                        {info}
                    </div>
                )}

                {mode === 'password' && (
                    <form onSubmit={handlePasswordLogin} className="flex flex-col gap-4">
                        <div>
                            <label className="label">Email Address</label>
                            <input type="email" required className="input" placeholder="name@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-1">
                                <label className="label mb-0">Password</label>
                                <button type="button" onClick={() => switchMode('otp-email')} className="text-xs text-primary font-medium hover:underline">
                                    Forgot password?
                                </button>
                            </div>
                            <input type="password" required className="input" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
                        </div>

                        <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full mt-2">
                            {isSubmitting ? 'Signing In...' : 'Sign In'}
                        </button>

                        <button type="button" onClick={() => switchMode('otp-email')} className="btn btn-outline w-full">
                            Login with OTP instead
                        </button>
                    </form>
                )}

                {mode === 'otp-email' && (
                    <form onSubmit={sendCode} className="flex flex-col gap-4">
                        <div>
                            <label className="label">Email Address</label>
                            <input type="email" required autoFocus className="input" placeholder="name@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                        </div>
                        <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full mt-2">
                            {isSubmitting ? 'Sending...' : 'Send code'}
                        </button>
                        <button type="button" onClick={() => switchMode('password')} className="text-sm text-primary font-medium hover:underline">
                            Back to password login
                        </button>
                    </form>
                )}

                {mode === 'otp-code' && (
                    <form onSubmit={verifyCode} className="flex flex-col gap-4">
                        <div>
                            <label className="label">6-digit code</label>
                            <input
                                type="text"
                                required
                                autoFocus
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                maxLength={6}
                                pattern="\d{6}"
                                className="input"
                                style={{ letterSpacing: '0.5em', textAlign: 'center', fontSize: '1.25rem' }}
                                placeholder="••••••"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                            />
                        </div>

                        <div>
                            <label className="label">Set a new password (optional)</label>
                            <input
                                type="password"
                                minLength={8}
                                autoComplete="new-password"
                                className="input"
                                placeholder="Leave empty to keep your current password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                            />
                        </div>

                        <button type="submit" disabled={isSubmitting || otp.length !== 6} className="btn btn-primary w-full mt-2">
                            {isSubmitting ? 'Verifying...' : 'Verify & sign in'}
                        </button>

                        <div className="flex justify-between text-sm">
                            <button type="button" onClick={() => switchMode('otp-email')} className="text-primary font-medium hover:underline">
                                Change email
                            </button>
                            <button type="button" disabled={cooldown > 0 || isSubmitting} onClick={() => sendCode()} className="text-primary font-medium hover:underline" style={{ opacity: cooldown > 0 ? 0.5 : 1 }}>
                                {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
                            </button>
                        </div>
                    </form>
                )}

                <p className="text-center mt-6 text-sm text-gray">
                    Don't have an account? <Link to="/signup" className="text-primary font-medium hover:underline">Sign up</Link>
                </p>
            </div>
        </div>
    );
};

export default Login;
