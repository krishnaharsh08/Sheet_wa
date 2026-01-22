import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, LineChart, LogOut, CreditCard, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Header = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState(null); // 'features', 'tools', 'resources'
    const profileDropdownRef = useRef(null);
    const navRef = useRef(null);

    const handleLogout = () => {
        logout();
        navigate('/');
        setProfileDropdownOpen(false);
    };

    // Close dropdowns when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
                setProfileDropdownOpen(false);
            }
            if (navRef.current && !navRef.current.contains(event.target)) {
                setActiveDropdown(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const navItemStyle = {
        color: '#444B59',
        fontSize: '15px',
        fontWeight: '500',
        textDecoration: 'none',
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        cursor: 'pointer',
        border: 'none',
        backgroundColor: 'transparent',
        padding: '0'
    };

    const dropdownContainerStyle = {
        position: 'absolute',
        top: '100%',
        left: '0',
        marginTop: '10px',
        backgroundColor: '#FFFFFF',
        borderRadius: '12px',
        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        border: '1px solid #F3F4F6',
        minWidth: '220px',
        zIndex: 10000,
        padding: '8px 0',
        display: 'flex',
        flexDirection: 'column'
    };

    const dropdownLinkStyle = {
        padding: '10px 20px',
        fontSize: '14px',
        color: '#444B59',
        textDecoration: 'none',
        fontWeight: '500',
        transition: 'all 0.2s',
        display: 'block'
    };

    const menuItems = {
        features: [
            { name: "For Google Sheets", path: "/features/google-sheets" },
            { name: "For Excel", path: "/features/excel" },
            { name: "For CSV", path: "/features/csv" },
            { name: "Chrome Extension", path: "/features/chrome-extension" },
            { name: "Edge Extension", path: "/features/edge-extension" },
            { name: "WA Sender", path: "/features/wa-sender" }
        ],
        tools: [
            { name: "WhatsApp Bulk Sender", path: "/tools/bulk-sender" },
            { name: "WhatsApp without Saving Number", path: "/tools/direct-message" },
            { name: "WhatsApp Privacy Extension", path: "/tools/privacy-extension" },
            { name: "WhatsApp Contact Saver", path: "/tools/contact-saver" },
            { name: "WhatsApp Number Checker", path: "/tools/number-checker" },
            { name: "WhatsApp Quick Reply", path: "/tools/quick-reply" }
        ],
        resources: [
            "Blogs",
            "Case Study",
            "Changelog",
            "Roadmap"
        ]
    };

    return (
        <div id="main-header" style={{
            width: '100%',
            height: '80px',
            backgroundColor: '#FFFFFF',
            borderBottom: '2px solid #F3F4F6',
            position: 'sticky',
            top: 0,
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center'
        }}>
            <div style={{
                width: '100%',
                maxWidth: '1280px',
                margin: '0 auto',
                padding: '0 40px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
            }}>
                {/* Logo */}
                <Link to="/" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none', gap: '10px' }}>
                    <div style={{
                        width: '32px',
                        height: '32px',
                        background: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%)',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#FFFFFF',
                        fontWeight: 'bold'
                    }}>S</div>
                    <span style={{ color: '#111827', fontSize: '20px', fontWeight: '800' }}>SheetWA</span>
                </Link>

                {/* Navigation Menu */}
                <div style={{ display: 'flex', gap: '32px', alignItems: 'center', position: 'relative' }} ref={navRef}>
                    {/* Features Dropdown */}
                    <div style={{ position: 'relative' }}>
                        <button
                            onClick={() => setActiveDropdown(activeDropdown === 'features' ? null : 'features')}
                            style={navItemStyle}
                        >
                            Features <ChevronDown size={14} />
                        </button>
                        {activeDropdown === 'features' && (
                            <div style={dropdownContainerStyle}>
                                {menuItems.features.map(item => (
                                    <Link key={item.name} to={item.path} style={dropdownLinkStyle} onMouseEnter={e => e.target.style.backgroundColor = '#F8FAFC'} onMouseLeave={e => e.target.style.backgroundColor = 'transparent'}>
                                        {item.name}
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Tools Dropdown */}
                    <div style={{ position: 'relative' }}>
                        <button
                            onClick={() => setActiveDropdown(activeDropdown === 'tools' ? null : 'tools')}
                            style={navItemStyle}
                        >
                            Tools <ChevronDown size={14} />
                        </button>
                        {activeDropdown === 'tools' && (
                            <div style={dropdownContainerStyle}>
                                {menuItems.tools.map(item => (
                                    <Link key={item.name} to={item.path} style={dropdownLinkStyle} onMouseEnter={e => e.target.style.backgroundColor = '#F8FAFC'} onMouseLeave={e => e.target.style.backgroundColor = 'transparent'}>
                                        {item.name}
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Resources Dropdown */}
                    <div style={{ position: 'relative' }}>
                        <button
                            onClick={() => setActiveDropdown(activeDropdown === 'resources' ? null : 'resources')}
                            style={navItemStyle}
                        >
                            Resources <ChevronDown size={14} />
                        </button>
                        {activeDropdown === 'resources' && (
                            <div style={dropdownContainerStyle}>
                                {menuItems.resources.map(item => (
                                    <Link key={item} to="#" style={dropdownLinkStyle} onMouseEnter={e => e.target.style.backgroundColor = '#F8FAFC'} onMouseLeave={e => e.target.style.backgroundColor = 'transparent'}>
                                        {item}
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>

                    <a href="#demos" style={navItemStyle}>Demos</a>
                    <Link to="/pricing" style={navItemStyle}>Pricing</Link>
                    <Link to="/partner" style={navItemStyle}>Partner</Link>
                    <Link to="/faqs" style={navItemStyle}>FAQs</Link>
                </div>

                {/* Right Side Buttons / Profile */}
                <div style={{ display: 'flex', gap: '15px', alignItems: 'center', position: 'relative' }} ref={profileDropdownRef}>
                    {user ? (
                        <div style={{ position: 'relative' }}>
                            <button
                                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                                style={{
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '50%',
                                    backgroundColor: '#3B82F6',
                                    border: 'none',
                                    color: '#FFFFFF',
                                    fontSize: '18px',
                                    fontWeight: '700',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    boxShadow: '0 4px 6px -1px rgba(59, 130, 246, 0.3)'
                                }}
                            >
                                {user.name ? user.name[0].toUpperCase() : 'H'}
                            </button>

                            {profileDropdownOpen && (
                                <div style={{
                                    ...dropdownContainerStyle,
                                    right: 0,
                                    left: 'auto',
                                    top: '50px',
                                    minWidth: '200px'
                                }}>
                                    <Link to="/profile" style={dropdownLinkStyle} onClick={() => setProfileDropdownOpen(false)} onMouseEnter={e => e.target.style.backgroundColor = '#F8FAFC'} onMouseLeave={e => e.target.style.backgroundColor = 'transparent'}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <User size={18} color="#64748B" /> Profile
                                        </div>
                                    </Link>
                                    <Link to="/reports/message-delivery" style={dropdownLinkStyle} onClick={() => setProfileDropdownOpen(false)} onMouseEnter={e => e.target.style.backgroundColor = '#F8FAFC'} onMouseLeave={e => e.target.style.backgroundColor = 'transparent'}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <LineChart size={18} color="#64748B" /> Reports
                                        </div>
                                    </Link>
                                    <Link to="/payments" style={dropdownLinkStyle} onClick={() => setProfileDropdownOpen(false)} onMouseEnter={e => e.target.style.backgroundColor = '#F8FAFC'} onMouseLeave={e => e.target.style.backgroundColor = 'transparent'}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <CreditCard size={18} color="#64748B" /> Payments
                                        </div>
                                    </Link>
                                    <div style={{ borderTop: '1px solid #F3F4F6', margin: '8px 0' }}></div>
                                    <button onClick={handleLogout} style={{ ...dropdownLinkStyle, border: 'none', backgroundColor: 'transparent', width: '100%', textAlign: 'left', cursor: 'pointer' }} onMouseEnter={e => e.target.style.backgroundColor = '#F8FAFC'} onMouseLeave={e => e.target.style.backgroundColor = 'transparent'}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <LogOut size={18} color="#EF4444" /> Logout
                                        </div>
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <>
                            <Link to="/login" style={{ color: '#4B5563', fontSize: '15px', fontWeight: '600', textDecoration: 'none' }}>Sign In</Link>
                            <Link to="/signup" style={{
                                background: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%)',
                                color: '#FFFFFF',
                                padding: '12px 24px',
                                borderRadius: '8px',
                                textDecoration: 'none',
                                fontWeight: '700',
                                fontSize: '15px',
                                boxShadow: '0 4px 6px -1px rgba(59, 130, 246, 0.3)'
                            }}>Get Started</Link>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Header;
