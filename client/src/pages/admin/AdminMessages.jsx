import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { apiFetch } from '../../utils/api';
import Pager from './Pager';
import { SkeletonRows, Tabs } from './AdminUI';
import styles from './UserManagement.module.css';

const STATUS_BADGE = { sent: 'badgeActive', success: 'badgeActive', failed: 'badgeSuspended', opened: 'badgeUser' };
const STATUS_TABS = [
    { value: '', label: 'All' },
    { value: 'sent', label: 'Sent' },
    { value: 'failed', label: 'Failed' },
    { value: 'opened', label: 'Opened' },
];

export default function AdminMessages() {
    const [params] = useSearchParams();
    const [data, setData] = useState({ messages: [], page: 1, pages: 0, total: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [page, setPage] = useState(1);
    const [status, setStatus] = useState(params.get('status') || '');
    const [search, setSearch] = useState('');
    const [debounced, setDebounced] = useState('');
    const [live, setLive] = useState(false);

    useEffect(() => {
        const t = setTimeout(() => { setDebounced(search); setPage(1); }, 300);
        return () => clearTimeout(t);
    }, [search]);

    // silent=true keeps the current rows on screen while live-refreshing
    const load = useCallback(async (silent = false) => {
        if (!silent) setLoading(true);
        setError('');
        try {
            const q = new URLSearchParams({ pageNumber: page });
            if (status) q.set('status', status);
            if (debounced) q.set('search', debounced);
            const res = await apiFetch(`/admin/messages?${q}`);
            if (res) setData(res);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [page, status, debounced]);

    useEffect(() => { load(); }, [load]);

    useEffect(() => {
        if (!live) return undefined;
        const id = setInterval(() => load(true), 10000);
        return () => clearInterval(id);
    }, [live, load]);

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>Message Monitoring</h1>
                    <p className={styles.muted}>Messages sent through the extension, newest first</p>
                </div>
                <button className={`${styles.liveBtn} ${live ? styles.liveBtnOn : ''}`} onClick={() => setLive(!live)} aria-pressed={live}>
                    <span className={styles.liveDot} /> {live ? 'Live (10s)' : 'Go live'}
                </button>
            </div>

            <div className={styles.filters}>
                <Tabs options={STATUS_TABS} value={status} onChange={(v) => { setStatus(v); setPage(1); }} />
                <div className={styles.searchWrap}>
                    <Search className={styles.searchIcon} />
                    <input className={styles.searchInput} placeholder="Recipient or user" value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
            </div>

            {error && <p className={styles.formError} role="alert">{error}</p>}

            <div className={styles.tableCard}>
                <div className={styles.tableWrap}>
                    <table className={styles.table}>
                        <thead className={styles.thead}>
                            <tr>
                                <th className={styles.th}>Time</th>
                                <th className={styles.th}>User</th>
                                <th className={styles.th}>Recipient</th>
                                <th className={styles.th}>Status</th>
                                <th className={styles.th}>Error</th>
                            </tr>
                        </thead>
                        <tbody className={styles.tbody}>
                            {loading ? (
                                <SkeletonRows cols={5} />
                            ) : data.messages.length === 0 ? (
                                <tr><td colSpan="5" className={styles.empty}>No messages match these filters</td></tr>
                            ) : data.messages.map((m) => (
                                <tr key={m._id} className={styles.rowHover}>
                                    <td className={`${styles.cell} ${styles.dateCell}`}>{new Date(m.createdAt).toLocaleString()}</td>
                                    <td className={styles.cell}>
                                        <div className={styles.userName}>{m.user?.name || 'Deleted user'}</div>
                                        <div className={styles.userEmail}>{m.user?.email}</div>
                                    </td>
                                    <td className={styles.cell}>{m.recipient}</td>
                                    <td className={styles.cell}>
                                        <span className={`${styles.badge} ${styles[STATUS_BADGE[m.status] || 'badgeUser']}`}>{m.status}</span>
                                    </td>
                                    <td className={`${styles.cell} ${styles.dateCell}`}>{m.error || '-'}</td>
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
