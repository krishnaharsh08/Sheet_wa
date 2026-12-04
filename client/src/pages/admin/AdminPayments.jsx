import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Download, Undo2, Copy } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { apiFetch } from '../../utils/api';
import { API_URL } from '../../config';
import Pager from './Pager';
import { useAdminUI, SkeletonRows, Tabs } from './AdminUI';
import styles from './UserManagement.module.css';

const STATUS_BADGE = { paid: 'badgeActive', failed: 'badgeSuspended', refunded: 'badgeUser' };
const STATUS_TABS = [
    { value: '', label: 'All' },
    { value: 'paid', label: 'Paid' },
    { value: 'failed', label: 'Failed' },
    { value: 'refunded', label: 'Refunded' },
];

export default function AdminPayments() {
    const { user } = useAuth();
    const { toast, confirm } = useAdminUI();
    const [params] = useSearchParams();
    const [data, setData] = useState({ payments: [], page: 1, pages: 0, total: 0, paidTotal: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [debounced, setDebounced] = useState('');
    const [filters, setFilters] = useState({ status: params.get('status') || '', plan: '', from: '', to: '' });

    useEffect(() => {
        const t = setTimeout(() => { setDebounced(search); setPage(1); }, 300);
        return () => clearTimeout(t);
    }, [search]);

    const queryString = useCallback(() => {
        const q = new URLSearchParams();
        if (debounced) q.set('search', debounced);
        Object.entries(filters).forEach(([k, v]) => v && q.set(k, v));
        return q;
    }, [debounced, filters]);

    const load = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const q = queryString();
            q.set('pageNumber', page);
            const res = await apiFetch(`/admin/payments?${q}`);
            if (res) setData(res);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [queryString, page]);

    useEffect(() => { load(); }, [load]);

    const setFilter = (key) => (value) => {
        setFilters((f) => ({ ...f, [key]: value && value.target ? value.target.value : value }));
        setPage(1);
    };
    const hasFilters = debounced || Object.values(filters).some(Boolean);

    const refund = async (p) => {
        const { confirmed, checked } = await confirm({
            title: `Refund ₹${p.amount}?`,
            message: `Payment ${p.transactionId} by ${p.user?.email || 'a deleted user'} will be marked refunded and removed from earnings. No money moves with the dummy gateway.`,
            confirmText: 'Refund',
            danger: true,
            checkboxLabel: "Also cancel the user's plan",
        });
        if (!confirmed) return;
        try {
            await apiFetch(`/admin/payments/${p._id}/refund`, { method: 'POST', body: JSON.stringify({ revokePlan: checked }) });
            toast(checked ? 'Payment refunded and plan cancelled' : 'Payment refunded');
            load();
        } catch (err) {
            toast(err.message, 'error');
        }
    };

    const copyId = async (id) => {
        try {
            await navigator.clipboard.writeText(id);
            toast('Transaction ID copied', 'info');
        } catch {
            toast('Could not copy', 'error');
        }
    };

    // CSV is not JSON, so apiFetch cannot be used here
    const exportCsv = async () => {
        try {
            const token = user?.token || JSON.parse(localStorage.getItem('userInfo'))?.token;
            const res = await fetch(`${API_URL}/admin/payments/export?${queryString()}`, { headers: { Authorization: `Bearer ${token}` } });
            if (!res.ok) throw new Error('Export failed');
            const url = URL.createObjectURL(await res.blob());
            const a = document.createElement('a');
            a.href = url;
            a.download = 'payments.csv';
            a.click();
            URL.revokeObjectURL(url);
            toast('Exported payments.csv');
        } catch (err) {
            toast(err.message, 'error');
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>Payments</h1>
                    <p className={styles.muted}>Paid total for current filter: <strong>₹{data.paidTotal.toLocaleString('en-IN')}</strong></p>
                </div>
                <button type="button" className={styles.addButton} onClick={exportCsv}>
                    <Download className={styles.icon} /> Export CSV
                </button>
            </div>

            <div className={styles.filters}>
                <Tabs options={STATUS_TABS} value={filters.status} onChange={setFilter('status')} />
                <div className={styles.searchWrap}>
                    <Search className={styles.searchIcon} />
                    <input className={styles.searchInput} placeholder="User or transaction ID" value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
                <select className={styles.select} value={filters.plan} onChange={setFilter('plan')} aria-label="Plan">
                    <option value="">All plans</option>
                    <option value="basic">Basic</option>
                    <option value="pro">Pro</option>
                </select>
                <input type="date" className={styles.select} value={filters.from} onChange={setFilter('from')} aria-label="From date" />
                <input type="date" className={styles.select} value={filters.to} onChange={setFilter('to')} aria-label="To date" />
                {hasFilters && (
                    <button className={styles.clearBtn} onClick={() => { setSearch(''); setFilters({ status: '', plan: '', from: '', to: '' }); setPage(1); }}>
                        Clear filters
                    </button>
                )}
            </div>

            {error && <p className={styles.formError} role="alert">{error}</p>}

            <div className={styles.tableCard}>
                <div className={styles.tableWrap}>
                    <table className={styles.table}>
                        <thead className={styles.thead}>
                            <tr>
                                <th className={styles.th}>Transaction</th>
                                <th className={styles.th}>User</th>
                                <th className={styles.th}>Plan</th>
                                <th className={styles.th}>Amount</th>
                                <th className={styles.th}>Status</th>
                                <th className={styles.th}>Date</th>
                                <th className={styles.th + ' text-right'}>Actions</th>
                            </tr>
                        </thead>
                        <tbody className={styles.tbody}>
                            {loading ? (
                                <SkeletonRows cols={7} />
                            ) : data.payments.length === 0 ? (
                                <tr><td colSpan="7" className={styles.empty}>No payments match these filters</td></tr>
                            ) : data.payments.map((p) => (
                                <tr key={p._id} className={styles.rowHover}>
                                    <td className={styles.cell}>
                                        <button className={styles.copyBtn} onClick={() => copyId(p.transactionId)} title="Copy transaction ID">
                                            <code className="text-xs">{p.transactionId}</code> <Copy size={12} />
                                        </button>
                                    </td>
                                    <td className={styles.cell}>
                                        <div className={styles.userName}>{p.user?.name || 'Deleted user'}</div>
                                        <div className={styles.userEmail}>{p.user?.email}</div>
                                    </td>
                                    <td className={styles.cell}>{p.plan}</td>
                                    <td className={styles.cell}>₹{p.amount.toLocaleString('en-IN')}</td>
                                    <td className={styles.cell}>
                                        <span className={`${styles.badge} ${styles[STATUS_BADGE[p.status]]}`}>{p.status}</span>
                                    </td>
                                    <td className={`${styles.cell} ${styles.dateCell}`}>{new Date(p.createdAt).toLocaleString()}</td>
                                    <td className={`${styles.cell} ${styles.actionsCell}`}>
                                        {p.status === 'paid' && (
                                            <button onClick={() => refund(p)} className={styles.actionToggleSuspend} title="Refund">
                                                <Undo2 className={styles.icon} />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <Pager page={data.page} pages={data.pages} total={data.total} onChange={setPage} />
            </div>
        </div>
    );
}
