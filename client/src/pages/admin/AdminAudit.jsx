import { useState, useEffect, useCallback } from 'react';
import { apiFetch } from '../../utils/api';
import Pager from './Pager';
import { SkeletonRows } from './AdminUI';
import styles from './UserManagement.module.css';

const ACTIONS = ['user.create', 'user.activate', 'user.deactivate', 'user.plan', 'user.delete', 'payment.refund'];

const describe = (l) => {
    const d = l.details;
    if (l.action === 'user.plan' && d?.after) return `${d.before?.plan} → ${d.after.plan}`;
    if (l.action === 'payment.refund' && d) return `₹${d.amount}${d.revokePlan ? ', plan cancelled' : ''}`;
    return '';
};

export default function AdminAudit() {
    const [data, setData] = useState({ logs: [], page: 1, pages: 0, total: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [page, setPage] = useState(1);
    const [action, setAction] = useState('');

    const load = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const q = new URLSearchParams({ pageNumber: page });
            if (action) q.set('action', action);
            setData(await apiFetch(`/admin/audit?${q}`));
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [page, action]);

    useEffect(() => { load(); }, [load]);

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>Audit Log</h1>
                    <p className={styles.muted}>Every admin action, newest first</p>
                </div>
                <select className={styles.select} value={action} onChange={(e) => { setAction(e.target.value); setPage(1); }} aria-label="Action">
                    <option value="">All actions</option>
                    {ACTIONS.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
            </div>

            {error && <p className={styles.formError} role="alert">{error}</p>}

            <div className={styles.tableCard}>
                <div className={styles.tableWrap}>
                    <table className={styles.table}>
                        <thead className={styles.thead}>
                            <tr>
                                <th className={styles.th}>Time</th>
                                <th className={styles.th}>Admin</th>
                                <th className={styles.th}>Action</th>
                                <th className={styles.th}>Target</th>
                                <th className={styles.th}>Details</th>
                            </tr>
                        </thead>
                        <tbody className={styles.tbody}>
                            {loading ? (
                                <SkeletonRows cols={5} />
                            ) : data.logs.length === 0 ? (
                                <tr><td colSpan="5" className={styles.empty}>No admin actions recorded yet</td></tr>
                            ) : data.logs.map((l) => (
                                <tr key={l._id} className={styles.rowHover}>
                                    <td className={`${styles.cell} ${styles.dateCell}`}>{new Date(l.createdAt).toLocaleString()}</td>
                                    <td className={styles.cell}>{l.adminEmail}</td>
                                    <td className={styles.cell}><code className="text-xs">{l.action}</code></td>
                                    <td className={styles.cell}>{l.targetLabel || '-'}</td>
                                    <td className={`${styles.cell} ${styles.dateCell}`}>{describe(l)}</td>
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
