import React, { createContext, useState, useEffect, useContext } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isExtensionInstalled, setIsExtensionInstalled] = useState(false);

    useEffect(() => {
        const userInfo = localStorage.getItem('userInfo');
        if (userInfo) {
            const parsedUser = JSON.parse(userInfo);
            setUser(parsedUser);
            // Broadcast token to extension
            if (parsedUser.token) {
                window.postMessage({ type: 'SHEETWA_AUTH_TOKEN', token: parsedUser.token }, '*');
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
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem('userInfo', JSON.stringify(data));
                setUser(data);
                if (data.token) {
                    window.postMessage({ type: 'SHEETWA_AUTH_TOKEN', token: data.token }, '*');
                }
                return { success: true, user: data };
            } else {
                return { success: false, message: data.message };
            }
        } catch (error) {
            return { success: false, message: 'Network error or server unavailable' };
        }
    };

    const register = async (name, email, password) => {
        try {
            const response = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password }),
            });

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem('userInfo', JSON.stringify(data));
                setUser(data);
                if (data.token) {
                    window.postMessage({ type: 'SHEETWA_AUTH_TOKEN', token: data.token }, '*');
                }
                return { success: true };
            } else {
                return { success: false, message: data.message };
            }
        } catch (error) {
            return { success: false, message: 'Network error or server unavailable' };
        }
    };


    const logout = () => {
        localStorage.removeItem('userInfo');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading, isExtensionInstalled }}>
            {children}
        </AuthContext.Provider>
    );
};
