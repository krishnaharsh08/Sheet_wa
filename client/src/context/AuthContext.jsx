import React, { createContext, useState, useEffect, useContext } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const HEALTH_URL = `${API_URL.replace(/\/api\/?$/, '')}/healthz`;

// Render's free plan sleeps after 15 idle minutes and takes up to ~60s to wake.
// While it wakes, requests fail (network error or 502/503/504), so keep retrying for a while.
const WAKE_TIMEOUT_MS = 90 * 1000;
const RETRY_DELAY_MS = 3000;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const fetchWithWake = async (url, options) => {
    const started = Date.now();
    for (;;) {
        try {
            const response = await fetch(url, options);
            if (![502, 503, 504].includes(response.status)) return response;
        } catch (err) {
            if (Date.now() - started > WAKE_TIMEOUT_MS) throw err;
        }
        if (Date.now() - started > WAKE_TIMEOUT_MS) throw new Error('Server did not wake up');
        await wait(RETRY_DELAY_MS);
    }
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isExtensionInstalled, setIsExtensionInstalled] = useState(false);

    useEffect(() => {
        // Start waking the server as soon as the site opens, so it is ready by the time the user logs in
        fetch(HEALTH_URL).catch(() => {});

        const userInfo = localStorage.getItem('userInfo');
        if (userInfo) {
            const parsedUser = JSON.parse(userInfo);
            setUser(parsedUser);
            // Broadcast token to extension
            if (parsedUser.token) {
                window.postMessage({ type: 'SHEETWA_AUTH_TOKEN', token: parsedUser.token }, window.location.origin);
            }
        }
        setLoading(false);

        // Extension detection logic
        const checkExtension = () => {
            if (document.body.getAttribute('data-sheetwa-extension-installed') === 'true') {
                setIsExtensionInstalled(true);
            }
        };

        checkExtension();

        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'attributes' && mutation.attributeName === 'data-sheetwa-extension-installed') {
                    checkExtension();
                }
            });
        });

        observer.observe(document.body, { attributes: true });

        return () => observer.disconnect();
    }, []);

    const login = async (email, password) => {
        try {
            const response = await fetchWithWake(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem('userInfo', JSON.stringify(data));
                setUser(data);
                if (data.token) {
                    window.postMessage({ type: 'SHEETWA_AUTH_TOKEN', token: data.token }, window.location.origin);
                }
                return { success: true, user: data };
            } else {
                return { success: false, message: data.message };
            }
        } catch {
            return { success: false, message: 'Could not reach the server. Check your internet connection and try again.' };
        }
    };

    const register = async (name, email, password) => {
        try {
            const response = await fetchWithWake(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password }),
            });

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem('userInfo', JSON.stringify(data));
                setUser(data);
                if (data.token) {
                    window.postMessage({ type: 'SHEETWA_AUTH_TOKEN', token: data.token }, window.location.origin);
                }
                return { success: true };
            } else {
                return { success: false, message: data.message };
            }
        } catch {
            return { success: false, message: 'Could not reach the server. Check your internet connection and try again.' };
        }
    };


    // Step 1 of OTP login: email a 6-digit code
    const requestOtp = async (email) => {
        try {
            const response = await fetchWithWake(`${API_URL}/auth/otp/request`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });
            const data = await response.json();
            return { success: response.ok, message: data.message };
        } catch {
            return { success: false, message: 'Could not reach the server. Check your internet connection and try again.' };
        }
    };

    // Step 2: exchange the code for a session; newPassword is optional (forgot-password flow)
    const loginWithOtp = async (email, otp, newPassword) => {
        try {
            const response = await fetchWithWake(`${API_URL}/auth/otp/verify`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, otp, ...(newPassword ? { newPassword } : {}) }),
            });
            const data = await response.json();
            if (response.ok) {
                localStorage.setItem('userInfo', JSON.stringify(data));
                setUser(data);
                if (data.token) {
                    window.postMessage({ type: 'SHEETWA_AUTH_TOKEN', token: data.token }, window.location.origin);
                }
                return { success: true, user: data };
            }
            return { success: false, message: data.message };
        } catch {
            return { success: false, message: 'Could not reach the server. Check your internet connection and try again.' };
        }
    };

    const logout = () => {
        localStorage.removeItem('userInfo');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, requestOtp, loginWithOtp, logout, loading, isExtensionInstalled }}>
            {children}
        </AuthContext.Provider>
    );
};
