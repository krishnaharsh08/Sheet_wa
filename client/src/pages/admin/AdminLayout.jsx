import { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AdminUIProvider } from './AdminUI';
import {
    LayoutDashboard,
    Users,
    LogOut,
    Menu,
    X,
    ShieldCheck,
    CreditCard,
    MessageSquare,
    ClipboardList,
    PanelLeftClose,
    PanelLeftOpen,
    ExternalLink
} from 'lucide-react';

const NAV_ITEMS = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/payments', label: 'Payments', icon: CreditCard },
    { to: '/admin/messages', label: 'Messages', icon: MessageSquare },
    { to: '/admin/audit', label: 'Audit Log', icon: ClipboardList },
];

const readCollapsed = () => {
    try { return localStorage.getItem('adminSidebarCollapsed') === '1'; } catch { return false; }
};

export default function AdminLayout() {
    const { logout, user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [collapsed, setCollapsed] = useState(readCollapsed);

    const current = NAV_ITEMS.find((i) => location.pathname.startsWith(i.to));

    useEffect(() => {
        document.title = `${current?.label || 'Admin'} · Admin Panel`;
    }, [current]);

    const toggleCollapsed = () => {
        const next = !collapsed;
        setCollapsed(next);
        try { localStorage.setItem('adminSidebarCollapsed', next ? '1' : '0'); } catch { /* storage unavailable */ }
    };

    const handleLogout = () => {
        logout();
        navigate('/admin-login');
    };

    const initial = (user?.name || 'A').charAt(0).toUpperCase();

    return (
        <AdminUIProvider>
            <div className="flex h-screen bg-slate-100">
                {mobileOpen && (
                    <div className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden" onClick={() => setMobileOpen(false)} aria-hidden="true" />
                )}

                <aside
                    className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-gradient-to-b from-slate-900 to-slate-950 text-white transition-all duration-200 lg:relative ${collapsed ? 'lg:w-20' : 'lg:w-64'} w-64 ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
                >
                    <div className="flex h-16 items-center border-b border-white/10 px-5">
                        <ShieldCheck className="h-8 w-8 shrink-0 text-red-500" />
                        {!collapsed && <span className="ml-2 text-lg font-bold tracking-tight">AdminPanel</span>}
                        <button onClick={() => setMobileOpen(false)} className="ml-auto lg:hidden" aria-label="Close menu">
                            <X className="h-6 w-6" />
                        </button>
                    </div>

                    <nav className="mt-4 flex-1 space-y-1 px-3">
                        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                            <NavLink
                                key={to}
                                to={to}
                                title={collapsed ? label : undefined}
                                onClick={() => setMobileOpen(false)}
                                className={({ isActive }) =>
                                    `group relative flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${collapsed ? 'lg:justify-center' : ''} ${isActive
                                        ? 'bg-white/10 text-white'
                                        : 'text-slate-400 hover:bg-white/5 hover:text-white'}`
                                }
                            >
                                {({ isActive }) => (
                                    <>
                                        {isActive && <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r bg-red-500" />}
                                        <Icon className="h-5 w-5 shrink-0" />
                                        <span className={collapsed ? 'ml-3 lg:hidden' : 'ml-3'}>{label}</span>
                                    </>
                                )}
                            </NavLink>
                        ))}
                    </nav>

                    <div className="border-t border-white/10 p-3">
                        <a
                            href="/dashboard"
                            target="_blank"
                            rel="noreferrer"
                            title={collapsed ? 'Open user site' : undefined}
                            className={`mb-1 flex items-center rounded-lg px-3 py-2 text-sm text-slate-400 transition-colors hover:bg-white/5 hover:text-white ${collapsed ? 'lg:justify-center' : ''}`}
                        >
                            <ExternalLink className="h-4 w-4 shrink-0" />
                            <span className={collapsed ? 'ml-3 lg:hidden' : 'ml-3'}>User site</span>
                        </a>
                        <button
                            onClick={handleLogout}
                            title={collapsed ? 'Sign out' : undefined}
                            className={`flex w-full items-center rounded-lg px-3 py-2 text-sm text-slate-400 transition-colors hover:bg-white/5 hover:text-white ${collapsed ? 'lg:justify-center' : ''}`}
                        >
                            <LogOut className="h-4 w-4 shrink-0" />
                            <span className={collapsed ? 'ml-3 lg:hidden' : 'ml-3'}>Sign out</span>
                        </button>
                    </div>
                </aside>

                <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
                    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4 sm:px-6">
                        <button onClick={() => setMobileOpen(true)} className="lg:hidden" aria-label="Open menu">
                            <Menu className="h-6 w-6 text-slate-600" />
                        </button>
                        <button onClick={toggleCollapsed} className="hidden text-slate-500 hover:text-slate-900 lg:block" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
                            {collapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
                        </button>
                        <h1 className="text-base font-semibold text-slate-900">{current?.label || 'Admin'}</h1>

                        <div className="ml-auto flex items-center gap-3">
                            <div className="hidden text-right sm:block">
                                <p className="text-sm font-medium leading-tight text-slate-900">{user?.name || 'Admin'}</p>
                                <p className="text-xs leading-tight text-slate-500">{user?.email}</p>
                            </div>
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-red-500 to-orange-500 text-sm font-bold text-white">
                                {initial}
                            </div>
                        </div>
                    </header>

                    <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6">
                        <Outlet />
                    </main>
                </div>
            </div>
        </AdminUIProvider>
    );
}
