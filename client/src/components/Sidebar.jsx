import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    Grid2X2, UserCircle, Users, Contact, UserMinus,
    FileText, CreditCard, BarChart2, Settings,
    Send, BookOpen, Headset, ChevronDown, ChevronUp
} from 'lucide-react';

const Sidebar = () => {
    const location = useLocation();
    const [reportsOpen, setReportsOpen] = useState(false);

    useEffect(() => {
        if (location.pathname.startsWith('/reports')) {
            setReportsOpen(true);
        }
    }, [location.pathname]);

    const menuItems = [
        { name: 'Home', icon: Grid2X2, path: '/dashboard' },
        { name: 'Profile', icon: UserCircle, path: '/profile' },
        { name: 'Team', icon: Users, path: '/team' },
        { name: 'Saved Contacts', icon: Contact, path: '/contacts' },
        { name: 'Unsubscribe List', icon: UserMinus, path: '/unsubscribe' },
        { name: 'Templates', icon: FileText, path: '/templates' },
        { name: 'Payments', icon: CreditCard, path: '/payments' },
    ];

    const reportsSubItems = [
        { name: 'Message Delivery', path: '/reports/message-delivery' },
        { name: 'Contact Download', path: '/reports/contact-download' },
        { name: 'Contact Verify', path: '/reports/contact-verify' },
    ];

    const sidebarStyle = {
        width: '260px',
        backgroundColor: '#FFFFFF',
        borderRight: '1px solid #E5E7EB',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        position: 'relative',
        zIndex: 10
    };

    const itemStyle = (isActive) => ({
        display: 'flex',
        alignItems: 'center',
        padding: '12px 20px',
        color: isActive ? '#3B82F6' : '#475569',
        backgroundColor: isActive ? '#E0F2FE' : 'transparent',
        textDecoration: 'none',
        fontSize: '15px',
        fontWeight: '500',
        gap: '14px',
        transition: 'all 0.2s',
        borderRight: isActive ? '3px solid #3B82F6' : '3px solid transparent',
        cursor: 'pointer'
    });

    const subItemStyle = (isActive) => ({
        display: 'flex',
        alignItems: 'center',
        padding: '12px 20px 12px 54px',
        color: isActive ? '#3B82F6' : '#64748B',
        backgroundColor: isActive ? '#E0F2FE' : 'transparent',
        textDecoration: 'none',
        fontSize: '14px',
        fontWeight: '500',
        transition: 'all 0.2s',
        borderRight: isActive ? '3px solid #3B82F6' : '3px solid transparent'
    });

    return (
        <aside style={sidebarStyle}>
            <div style={{ flex: 1, paddingTop: '10px' }}>
                {menuItems.map((item) => (
                    <Link key={item.name} to={item.path} style={itemStyle(location.pathname === item.path)}>
                        <item.icon size={20} style={{ color: location.pathname === item.path ? '#3B82F6' : '#64748B' }} />
                        <span style={{ flex: 1 }}>{item.name}</span>
                    </Link>
                ))}

                {/* Reports Dropdown */}
                <div style={itemStyle(location.pathname.startsWith('/reports') && !reportsOpen)} onClick={() => setReportsOpen(!reportsOpen)}>
                    <BarChart2 size={20} style={{ color: location.pathname.startsWith('/reports') ? '#3B82F6' : '#64748B' }} />
                    <span style={{ flex: 1 }}>Reports</span>
                    {reportsOpen ? <ChevronUp size={14} color="#94A3B8" /> : <ChevronDown size={14} color="#94A3B8" />}
                </div>

                {reportsOpen && (
                    <div style={{ backgroundColor: '#F8FAFC' }}>
                        {reportsSubItems.map((subItem) => (
                            <Link key={subItem.name} to={subItem.path} style={subItemStyle(location.pathname === subItem.path)}>
                                {subItem.name}
                            </Link>
                        ))}
                    </div>
                )}

                <Link to="/settings" style={itemStyle(location.pathname === '/settings')}>
                    <Settings size={20} style={{ color: location.pathname === '/settings' ? '#3B82F6' : '#64748B' }} />
                    <span style={{ flex: 1 }}>Settings</span>
                    <span style={{
                        fontSize: '10px',
                        padding: '1px 6px',
                        borderRadius: '12px',
                        border: '1px solid #8B5CF6',
                        color: '#8B5CF6',
                        fontWeight: '600',
                        backgroundColor: '#F5F3FF'
                    }}>New</span>
                </Link>

                <div style={{ padding: '20px' }}>
                    <button
                        onClick={() => alert('Extension installation coming soon! This will link to the Chrome Web Store.')}
                        style={{
                            width: '100%',
                            backgroundColor: '#3B82F6',
                            color: '#FFFFFF',
                            border: 'none',
                            borderRadius: '25px',
                            padding: '13px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '10px',
                            fontWeight: '700',
                            fontSize: '15px',
                            cursor: 'pointer',
                            boxShadow: '0 4px 6px -1px rgba(59, 130, 246, 0.3)'
                        }}>
                        Install Extension <Send size={18} />
                    </button>
                </div>
            </div>

            <div style={{ borderTop: '1px solid #F3F4F6', padding: '10px 0' }}>
                <Link to="/guidelines" style={itemStyle(location.pathname === '/guidelines')}>
                    <BookOpen size={20} color="#64748B" />
                    <span>Guidelines</span>
                </Link>
                <Link to="/support" style={itemStyle(location.pathname === '/support')}>
                    <Headset size={20} color="#64748B" />
                    <span>Support</span>
                </Link>
            </div>
        </aside>
    );
};

export default Sidebar;
