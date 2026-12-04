import { useState, useEffect, useCallback } from 'react';
import {
    Search, UserX, UserCheck, Trash2, UserPlus, X, Eye
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { apiFetch } from '../../utils/api';
import Pager from './Pager';
import { useAdminUI, SkeletonRows } from './AdminUI';
import styles from './UserManagement.module.css';

// A plan only counts while it has not expired
const activePlan = (u) => (u.plan && u.plan !== 'free' && u.planExpiresAt && new Date(u.planExpiresAt) > new Date() ? u.plan : 'free');

function UserDetail({ userId, onClose, onChanged }) {
    const { toast, confirm } = useAdminUI();
    const [detail, setDetail] = useState(null);
    const [error, setError] = useState('');
    const [plan, setPlan] = useState('basic');
    const [days, setDays] = useState(30);
    const [saving, setSaving] = useState(false);

    const load = useCallback(async () => {
        try {
            setDetail(await apiFetch(`/admin/users/${userId}`));
        } catch (err) {
            setError(err.message);
        }
    }, [userId]);

    useEffect(() => { load(); }, [load]);

    useEffect(() => {
        const onKey = (e) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    const savePlan = async (body) => {
        setSaving(true);
        setError('');
        try {
            await apiFetch(`/admin/users/${userId}/plan`, { method: 'PUT', body: JSON.stringify(body) });
            toast(body.plan === 'free' ? 'Plan cancelled' : `${body.plan} plan granted for ${body.days} days`);
            await load();
            onChanged();
        } catch (err) {
            setError(err.message);
            toast(err.message, 'error');
        } finally {
            setSaving(false);
        }
    };

    const u = detail?.user;

    return (
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
                <div className={styles.modalHeader}>
                    <h2 className={styles.formTitle}>{u ? u.name : 'User details'}</h2>
                    <button onClick={onClose} aria-label="Close"><X className={styles.icon} /></button>
                </div>

                {!detail && !error && <p className={styles.muted}>Loading...</p>}
                {error && <p className={styles.formError} role="alert">{error}</p>}

                {u && (
                    <div className="space-y-5">
                        <div className={styles.detailGrid}>
                            <div><span className={styles.muted}>Email</span><div>{u.email}</div></div>
                            <div><span className={styles.muted}>Joined</span><div>{new Date(u.createdAt).toLocaleDateString()}</div></div>
                            <div><span className={styles.muted}>Role / status</span><div>{u.role}, {u.isActive ? 'active' : 'suspended'}</div></div>
                            <div><span className={styles.muted}>Team</span>
                                <div>{u.teamAdmin ? `Member of ${u.teamAdmin.name}` : 'No team'}{detail.teamMembers ? `, ${detail.teamMembers} member(s) in own team` : ''}</div>
                            </div>
                            <div><span className={styles.muted}>Messages sent / failed</span><div>{detail.usage.sent} / {detail.usage.failed}</div></div>
                            <div><span className={styles.muted}>Plan</span>
                                <div>{activePlan(u)}{activePlan(u) !== 'free' && ` until ${new Date(u.planExpiresAt).toLocaleDateString()}`}</div>
                            </div>
                        </div>

                        <div className={styles.planBox}>
                            <h3 className={styles.userName}>Manage subscription</h3>
                            <div className={styles.filters}>
                                <select className={styles.select} value={plan} onChange={(e) => setPlan(e.target.value)} aria-label="Plan">
                                    <option value="basic">Basic</option>
                                    <option value="pro">Pro</option>
                                </select>
                                <input className={styles.select} type="number" min="1" max="3650" value={days} onChange={(e) => setDays(Number(e.target.value))} aria-label="Days" style={{ width: '90px' }} />
                                <span className={styles.muted}>days from today</span>
                                <button className={styles.submitButton} disabled={saving || !days} onClick={() => savePlan({ plan, days })}>Grant plan</button>
                                <button className={styles.dangerButton} disabled={saving || activePlan(u) === 'free'}
                                    onClick={async () => (await confirm({ title: 'Cancel plan?', message: 'The user drops to the free plan immediately.', confirmText: 'Cancel plan', danger: true })).confirmed && savePlan({ plan: 'free' })}>
                                    Cancel plan
                                </button>
                            </div>
                        </div>

                        <div>
                            <h3 className={styles.userName}>Payments</h3>
                            {detail.payments.length === 0 ? <p className={styles.muted}>No payments</p> : (
                                <table className={styles.table}>
                                    <tbody>
                                        {detail.payments.map((p) => (
                                            <tr key={p._id}>
                                                <td className={styles.cell}>{new Date(p.createdAt).toLocaleDateString()}</td>
                                                <td className={styles.cell}>{p.plan}</td>
                                                <td className={styles.cell}>₹{p.amount}</td>
                                                <td className={styles.cell}>{p.status}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default function UserManagement() {
    const { toast, confirm } = useAdminUI();
    const [params] = useSearchParams();
    const [data, setData] = useState({ users: [], page: 1, pages: 0, total: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [debounced, setDebounced] = useState('');
    const [filters, setFilters] = useState({ status: params.get('status') || '', plan: params.get('plan') || '', role: '' });
    const [page, setPage] = useState(1);
    const [selectedId, setSelectedId] = useState(null);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [creating, setCreating] = useState(false);
    const [createError, setCreateError] = useState('');
    const [newUser, setNewUser] = useState({ name: '', email: '', password: '' });

    useEffect(() => {
        const t = setTimeout(() => { setDebounced(search); setPage(1); }, 300);
        return () => clearTimeout(t);
    }, [search]);

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const q = new URLSearchParams({ pageNumber: page });
            if (debounced) q.set('search', debounced);
            Object.entries(filters).forEach(([k, v]) => v && q.set(k, v));
            const res = await apiFetch(`/admin/users?${q}`);
            if (res) setData(res);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [page, debounced, filters]);

    useEffect(() => { fetchUsers(); }, [fetchUsers]);

    const setFilter = (key) => (e) => { setFilters({ ...filters, [key]: e.target.value }); setPage(1); };

    const createUser = async (event) => {
        event.preventDefault();
        setCreateError('');
        setCreating(true);
        try {
            await apiFetch('/admin/users', { method: 'POST', body: JSON.stringify(newUser) });
            setNewUser({ name: '', email: '', password: '' });
            setShowCreateForm(false);
            toast('User created');
            await fetchUsers();
        } catch (err) {
            setCreateError(err.message || 'Unable to create user');
        } finally {
            setCreating(false);
        }
    };

    const toggleStatus = async (u) => {
        const { confirmed } = await confirm({
            title: u.isActive ? `Suspend ${u.name}?` : `Reactivate ${u.name}?`,
            message: u.isActive ? 'They will be signed out of API access immediately and cannot log in.' : 'They will be able to log in again.',
            confirmText: u.isActive ? 'Suspend' : 'Reactivate',
            danger: u.isActive,
        });
        if (!confirmed) return;
        try {
            await apiFetch(`/admin/users/${u._id}/status`, { method: 'PUT', body: JSON.stringify({ isActive: !u.isActive }) });
            toast(u.isActive ? 'User suspended' : 'User reactivated');
            fetchUsers();
        } catch (err) {
            toast(err.message, 'error');
        }
    };

    const deleteUser = async (u) => {
        const { confirmed } = await confirm({
            title: `Delete ${u.name}?`,
            message: `${u.email} will be permanently removed. Their payment history is kept. This cannot be undone.`,
            confirmText: 'Delete',
            danger: true,
        });
        if (!confirmed) return;
        try {
            await apiFetch(`/admin/users/${u._id}`, { method: 'DELETE' });
            toast('User deleted');
            fetchUsers();
        } catch (err) {
            toast(err.message, 'error');
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.title}>User Management</h1>
                <button
                    type="button"
                    className={styles.addButton}
                    onClick={() => { setCreateError(''); setShowCreateForm(!showCreateForm); }}
                >
                    {showCreateForm ? <X className={styles.icon} /> : <UserPlus className={styles.icon} />}
                    {showCreateForm ? 'Cancel' : 'Add user'}
                </button>
            </div>

            <div className={styles.filters}>
                <div className={styles.searchWrap}>
                    <Search className={styles.searchIcon} />
                    <input type="text" placeholder="Search name or email" className={styles.searchInput} value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
                <select className={styles.select} value={filters.status} onChange={setFilter('status')} aria-label="Status">
                    <option value="">All statuses</option>
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                </select>
                <select className={styles.select} value={filters.plan} onChange={setFilter('plan')} aria-label="Plan">
                    <option value="">All plans</option>
                    <option value="paid">Any paid plan</option>
                    <option value="basic">Basic</option>
                    <option value="pro">Pro</option>
                    <option value="free">Free / expired</option>
                </select>
                <select className={styles.select} value={filters.role} onChange={setFilter('role')} aria-label="Role">
                    <option value="">All roles</option>
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                </select>
            </div>

            {showCreateForm && (
                <form className={styles.createForm} onSubmit={createUser}>
                    <h2 className={styles.formTitle}>Create user account</h2>
                    <div className={styles.formFields}>
                        <label className={styles.formField}>
                            <span>Name</span>
                            <input required minLength={2} maxLength={64} value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} autoComplete="name" />
                        </label>
                        <label className={styles.formField}>
                            <span>Email</span>
                            <input required type="email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} autoComplete="email" />
                        </label>
                        <label className={styles.formField}>
                            <span>Temporary password</span>
                            <input required type="password" minLength={8} maxLength={128} value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} autoComplete="new-password" />
                        </label>
                    </div>
                    {createError && <p className={styles.formError} role="alert">{createError}</p>}
                    <button type="submit" className={styles.submitButton} disabled={creating}>
                        {creating ? 'Creating...' : 'Create user'}
                    </button>
                </form>
            )}

            {error && <p className={styles.formError} role="alert">{error}</p>}

            <div className={styles.tableCard}>
                <div className={styles.tableWrap}>
                    <table className={styles.table}>
                        <thead className={styles.thead}>
                            <tr>
                                <th className={styles.th}>User</th>
                                <th className={styles.th}>Role</th>
                                <th className={styles.th}>Plan</th>
                                <th className={styles.th}>Status</th>
                                <th className={styles.th}>Joined</th>
                                <th className={styles.th + ' text-right'}>Actions</th>
                            </tr>
                        </thead>
                        <tbody className={styles.tbody}>
                            {loading ? (
                                <SkeletonRows cols={6} />
                            ) : data.users.length === 0 ? (
                                <tr><td colSpan="6" className={styles.empty}>No users found</td></tr>
                            ) : (
                                data.users.map((u) => (
                                    <tr key={u._id} className={styles.rowHover}>
                                        <td className={styles.cell}>
                                            <div className="flex items-center">
                                                <div className={styles.avatar}>{u.name.charAt(0)}</div>
                                                <div className="ml-4">
                                                    <div className={styles.userName}>{u.name}</div>
                                                    <div className={styles.userEmail}>{u.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className={styles.cell}>
                                            <span className={`${styles.badge} ${u.role === 'admin' ? styles.badgeAdmin : styles.badgeUser}`}>{u.role}</span>
                                        </td>
                                        <td className={styles.cell}>
                                            <span className={`${styles.badge} ${activePlan(u) === 'free' ? styles.badgeUser : styles.badgeActive}`}>{activePlan(u)}</span>
                                        </td>
                                        <td className={styles.cell}>
                                            <span className={`${styles.badge} ${u.isActive ? styles.badgeActive : styles.badgeSuspended}`}>
                                                {u.isActive ? 'Active' : 'Suspended'}
                                            </span>
                                        </td>
                                        <td className={`${styles.cell} ${styles.dateCell}`}>{new Date(u.createdAt).toLocaleDateString()}</td>
                                        <td className={`${styles.cell} ${styles.actionsCell}`}>
                                            <button onClick={() => setSelectedId(u._id)} className={styles.actionView} title="View details">
                                                <Eye className={styles.icon} />
                                            </button>
                                            <button
                                                onClick={() => toggleStatus(u)}
                                                className={u.isActive ? styles.actionToggleSuspend : styles.actionToggleActive}
                                                title={u.isActive ? 'Suspend User' : 'Activate User'}
                                            >
                                                {u.isActive ? <UserX className={styles.icon} /> : <UserCheck className={styles.icon} />}
                                            </button>
                                            <button onClick={() => deleteUser(u)} className={styles.actionDelete} title="Delete User">
                                                <Trash2 className={styles.icon} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <Pager page={data.page} pages={data.pages} total={data.total} onChange={setPage} />
            </div>

            {selectedId && <UserDetail userId={selectedId} onClose={() => setSelectedId(null)} onChanged={fetchUsers} />}
        </div>
    );
}
