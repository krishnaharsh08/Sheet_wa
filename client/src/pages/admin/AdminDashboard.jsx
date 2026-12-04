import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
    AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { Users, Send, AlertTriangle, IndianRupee, Crown, RefreshCw, ArrowRight } from 'lucide-react';
import { apiFetch } from '../../utils/api';
import { Tabs, Skeleton } from './AdminUI';
import styles from './AdminDashboard.module.css';

const RANGES = [
    { value: 7, label: '7 days' },
    { value: 30, label: '30 days' },
    { value: 90, label: '90 days' },
];

const CHART_TABS = [
    { value: 'messages', label: 'Messages' },
    { value: 'revenue', label: 'Revenue' },
    { value: 'signups', label: 'Signups' },
];

const PLAN_COLORS = { free: '#94a3b8', basic: '#3b82f6', pro: '#8b5cf6' };
const DAY_MS = 24 * 60 * 60 * 1000;
const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

// The API only returns days that have data; fill the gaps with zeros so charts are continuous
const fillDays = (rows, days, fields) => {
    const byDay = new Map((rows || []).map((r) => [r._id, r]));
    return Array.from({ length: days }, (_, i) => {
        const day = new Date(Date.now() - (days - 1 - i) * DAY_MS).toISOString().slice(0, 10);
        const row = byDay.get(day);
        const out = { day, label: new Date(`${day}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' }) };
        fields.forEach(([key, src]) => { out[key] = row?.[src] || 0; });
        return out;
    });
};

function Kpi({ to, label, value, sub, icon: Icon, gradient }) {
    return (
        <Link to={to} className={styles.kpi}>
            <div className={styles.kpiTop}>
                <span className={styles.kpiLabel}>{label}</span>
                <span className={styles.kpiIcon} style={{ background: gradient }}><Icon size={19} /></span>
            </div>
            <div className={styles.kpiValue}>{value}</div>
            <div className={styles.kpiSub}>{sub}</div>
            <ArrowRight size={16} className={styles.kpiArrow} />
        </Link>
    );
}

function LoadingState() {
    return (
        <div className={styles.container}>
            <Skeleton width="220px" height={28} />
            <div className={styles.statsGrid}>
                {Array.from({ length: 5 }, (_, i) => (
                    <div key={i} className={styles.kpi}>
                        <Skeleton width="50%" />
                        <Skeleton width="40%" height={30} style={{ marginTop: 14 }} />
                        <Skeleton width="70%" style={{ marginTop: 12 }} />
                    </div>
                ))}
            </div>
            <div className={styles.grid}>
                <div className={styles.card}><Skeleton height={300} /></div>
                <div className={styles.card}><Skeleton height={300} /></div>
            </div>
        </div>
    );
}

export default function AdminDashboard() {
    const [days, setDays] = useState(30);
    const [tab, setTab] = useState('messages');
    const [stats, setStats] = useState(null);
    const [error, setError] = useState('');
    const [refreshing, setRefreshing] = useState(false);
    const [live, setLive] = useState(false);
    const [updatedAt, setUpdatedAt] = useState(null);
    const [activePlan, setActivePlan] = useState(null);

    const load = useCallback(async () => {
        setRefreshing(true);
        try {
            const data = await apiFetch(`/admin/dashboard?days=${days}`);
            if (data) {
                setStats(data);
                setError('');
                setUpdatedAt(new Date());
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setRefreshing(false);
        }
    }, [days]);

    useEffect(() => { load(); }, [load]);

    useEffect(() => {
        if (!live) return undefined;
        const id = setInterval(load, 30000);
        return () => clearInterval(id);
    }, [live, load]);

    const series = useMemo(() => {
        if (!stats) return null;
        const failed = new Map(stats.failedDaily.map((r) => [r._id, r.count]));
        const messages = fillDays(stats.dailyUsage, days, [['total', 'count']]).map((r) => ({ ...r, failed: failed.get(r.day) || 0 }));
        return {
            messages,
            revenue: fillDays(stats.revenueDaily, days, [['total', 'total'], ['count', 'count']]),
            signups: fillDays(stats.signupsDaily, days, [['total', 'count']]),
        };
    }, [stats, days]);

    if (!stats && !error) return <LoadingState />;
    if (!stats) {
        return (
            <div className={styles.errorBox} role="alert">
                <AlertTriangle /> <span>Could not load dashboard: {error}</span>
                <button onClick={load}>Retry</button>
            </div>
        );
    }

    const failRate = stats.messages.total ? Math.round((stats.messages.failed / stats.messages.total) * 100) : 0;
    const chartTotal = series[tab].reduce((sum, r) => sum + (r.total || 0), 0);
    const chartNumber = tab === 'revenue' ? money(chartTotal) : chartTotal.toLocaleString('en-IN');
    const chartNoun = { messages: 'messages', revenue: 'earned', signups: 'new users' }[tab];

    const planData = ['free', 'basic', 'pro'].map((k) => ({ key: k, name: k[0].toUpperCase() + k.slice(1), value: stats.plans[k] }));
    const planTotal = planData.reduce((s, p) => s + p.value, 0);

    const axis = { stroke: '#94a3b8', fontSize: 12, tickLine: false, axisLine: false };
    const tooltipStyle = { borderRadius: 10, border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(15,23,42,0.08)' };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h2 className={styles.headerTitle}>Overview</h2>
                    <p className={styles.headerMeta}>
                        {error ? <span className={styles.warn}>Update failed: {error}</span> : `Updated ${updatedAt?.toLocaleTimeString()}`}
                    </p>
                </div>
                <div className={styles.controls}>
                    <Tabs options={RANGES} value={days} onChange={setDays} />
                    <button className={`${styles.iconBtn} ${live ? styles.iconBtnOn : ''}`} onClick={() => setLive(!live)} aria-pressed={live} title="Refresh every 30 seconds">
                        {live && <span className={styles.liveDot} />} Live
                    </button>
                    <button className={styles.iconBtn} onClick={load} disabled={refreshing} aria-label="Refresh">
                        <RefreshCw size={15} className={refreshing ? styles.spin : ''} /> Refresh
                    </button>
                </div>
            </div>

            <div className={styles.statsGrid}>
                <Kpi to="/admin/users" label="Total users" value={stats.users.total.toLocaleString('en-IN')}
                    sub={`${stats.users.active} active · ${stats.users.deactivated} suspended`}
                    icon={Users} gradient="linear-gradient(135deg,#3b82f6,#2563eb)" />
                <Kpi to="/admin/users?plan=paid" label="Paying users" value={stats.revenue.payingUsers}
                    sub={`${stats.plans.basic} Basic · ${stats.plans.pro} Pro`}
                    icon={Crown} gradient="linear-gradient(135deg,#a78bfa,#7c3aed)" />
                <Kpi to="/admin/payments?status=paid" label="Total earnings" value={money(stats.revenue.totalEarnings)}
                    sub={`${money(stats.revenue.last30Days)} in last 30 days`}
                    icon={IndianRupee} gradient="linear-gradient(135deg,#fbbf24,#d97706)" />
                <Kpi to="/admin/messages?status=sent" label="Messages sent" value={stats.messages.sent.toLocaleString('en-IN')}
                    sub={`${stats.messages.total.toLocaleString('en-IN')} logged in total`}
                    icon={Send} gradient="linear-gradient(135deg,#34d399,#059669)" />
                <Kpi to="/admin/messages?status=failed" label="Failed messages" value={stats.messages.failed.toLocaleString('en-IN')}
                    sub={<span className={failRate >= 10 ? styles.warn : ''}>{failRate}% failure rate{failRate >= 10 ? ', needs attention' : ''}</span>}
                    icon={AlertTriangle} gradient="linear-gradient(135deg,#f87171,#dc2626)" />
            </div>

            <div className={styles.grid}>
                <div className={styles.card}>
                    <div className={styles.cardHead}>
                        <div>
                            <div className={styles.bigNumber}>{chartNumber}</div>
                            <div className={styles.cardSub}>{chartNoun} in the last {days} days</div>
                        </div>
                        <Tabs options={CHART_TABS} value={tab} onChange={setTab} />
                    </div>
                    <div className={styles.plot}>
                        <ResponsiveContainer width="100%" height="100%">
                            {tab === 'revenue' ? (
                                <BarChart data={series.revenue} margin={{ left: -10, right: 4 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="label" {...axis} interval="preserveStartEnd" minTickGap={24} />
                                    <YAxis {...axis} tickFormatter={(v) => `₹${v}`} />
                                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#f1f5f9' }} formatter={(v, name) => (name === 'total' ? [money(v), 'Earnings'] : [v, 'Payments'])} />
                                    <Bar dataKey="total" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                                </BarChart>
                            ) : (
                                <AreaChart data={series[tab]} margin={{ left: -10, right: 4 }}>
                                    <defs>
                                        <linearGradient id="gMain" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor={tab === 'signups' ? '#3b82f6' : '#10b981'} stopOpacity={0.35} />
                                            <stop offset="100%" stopColor={tab === 'signups' ? '#3b82f6' : '#10b981'} stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="label" {...axis} interval="preserveStartEnd" minTickGap={24} />
                                    <YAxis {...axis} allowDecimals={false} />
                                    <Tooltip contentStyle={tooltipStyle} />
                                    <Area type="monotone" dataKey="total" name={tab === 'signups' ? 'Signups' : 'Messages'}
                                        stroke={tab === 'signups' ? '#3b82f6' : '#10b981'} strokeWidth={2.5} fill="url(#gMain)" activeDot={{ r: 6 }} />
                                    {tab === 'messages' && (
                                        <Area type="monotone" dataKey="failed" name="Failed" stroke="#ef4444" strokeWidth={2} fill="none" activeDot={{ r: 5 }} />
                                    )}
                                </AreaChart>
                            )}
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className={styles.card}>
                    <div className={styles.cardHead}>
                        <div>
                            <div className={styles.cardTitle}>Users by plan</div>
                            <div className={styles.cardSub}>Click a plan to view its users</div>
                        </div>
                    </div>
                    <div className={styles.donutWrap}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={planTotal ? planData : [{ key: 'none', name: 'No users', value: 1 }]} dataKey="value" innerRadius={62} outerRadius={92} paddingAngle={planTotal ? 3 : 0}
                                    onMouseEnter={(_, i) => setActivePlan(planData[i]?.key)} onMouseLeave={() => setActivePlan(null)} stroke="none">
                                    {(planTotal ? planData : [{ key: 'none' }]).map((p) => (
                                        <Cell key={p.key} fill={PLAN_COLORS[p.key] || '#e2e8f0'} fillOpacity={activePlan && activePlan !== p.key ? 0.35 : 1} />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>
                        <div className={styles.donutCenter}>
                            <span className={styles.donutTotal}>{planTotal}</span>
                            <span className={styles.donutLabel}>users</span>
                        </div>
                    </div>
                    <div className={styles.legend}>
                        {planData.map((p) => (
                            <Link key={p.key} to={`/admin/users?plan=${p.key}`}
                                className={`${styles.legendRow} ${activePlan === p.key ? styles.legendRowOn : ''}`}
                                onMouseEnter={() => setActivePlan(p.key)} onMouseLeave={() => setActivePlan(null)}>
                                <span className={styles.legendDot} style={{ background: PLAN_COLORS[p.key] }} />
                                {p.name}
                                <span className={styles.legendCount}>{p.value}</span>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>

            <div className={styles.card}>
                <div className={styles.cardHead}>
                    <div>
                        <div className={styles.cardTitle}>Recent payments</div>
                        <div className={styles.cardSub}>Latest successful payments</div>
                    </div>
                    <Link to="/admin/payments" className={styles.link}>View all <ArrowRight size={14} /></Link>
                </div>
                {stats.revenue.recentPayments.length === 0 ? (
                    <div className={styles.empty}>No payments yet</div>
                ) : (
                    <div className={styles.payList}>
                        {stats.revenue.recentPayments.map((p) => (
                            <div key={p._id} className={styles.payRow}>
                                <div className={styles.payAvatar}>{(p.user?.name || '?').charAt(0).toUpperCase()}</div>
                                <div className={styles.payWho}>
                                    <div className={styles.payName}>{p.user?.email || 'Deleted user'}</div>
                                    <div className={styles.payMeta}>{p.plan} plan · {new Date(p.createdAt).toLocaleString()}</div>
                                </div>
                                <div className={styles.payAmount}>+{money(p.amount)}</div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
