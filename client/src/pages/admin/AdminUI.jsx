import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import styles from './AdminUI.module.css';

const AdminUIContext = createContext(null);

// useAdminUI() -> { toast(message, type?), confirm({ title, message, confirmText, danger, checkboxLabel }) }
// confirm() resolves to { confirmed, checked }
// eslint-disable-next-line react-refresh/only-export-components
export const useAdminUI = () => useContext(AdminUIContext);

const TOAST_ICONS = { success: CheckCircle2, error: AlertCircle, info: Info };

export function AdminUIProvider({ children }) {
    const [toasts, setToasts] = useState([]);
    const [dialog, setDialog] = useState(null);
    const nextId = useRef(1);

    const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);

    const toast = useCallback((message, type = 'success') => {
        const id = nextId.current++;
        setToasts((t) => [...t.slice(-3), { id, message, type }]);
        setTimeout(() => dismiss(id), 4000);
    }, [dismiss]);

    const confirm = useCallback((opts) => new Promise((resolve) => {
        setDialog({ opts, resolve, checked: false });
    }), []);

    const close = (confirmed) => {
        dialog.resolve({ confirmed, checked: dialog.checked });
        setDialog(null);
    };

    useEffect(() => {
        if (!dialog) return undefined;
        const onKey = (e) => {
            if (e.key === 'Escape') {
                dialog.resolve({ confirmed: false, checked: false });
                setDialog(null);
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [dialog]);

    return (
        <AdminUIContext.Provider value={{ toast, confirm }}>
            {children}

            <div className={styles.toastStack} aria-live="polite">
                {toasts.map((t) => {
                    const Icon = TOAST_ICONS[t.type] || Info;
                    return (
                        <div key={t.id} className={`${styles.toast} ${styles['toast' + t.type[0].toUpperCase() + t.type.slice(1)]}`} role="status">
                            <Icon size={18} className={styles.toastIcon} />
                            <span className={styles.toastBody}>{t.message}</span>
                            <button className={styles.toastClose} onClick={() => dismiss(t.id)} aria-label="Dismiss"><X size={16} /></button>
                        </div>
                    );
                })}
            </div>

            {dialog && (
                <div className={styles.confirmOverlay} onClick={() => close(false)}>
                    <div className={styles.confirmBox} onClick={(e) => e.stopPropagation()} role="alertdialog" aria-modal="true" aria-labelledby="confirm-title">
                        <h2 id="confirm-title" className={styles.confirmTitle}>{dialog.opts.title}</h2>
                        {dialog.opts.message && <p className={styles.confirmMessage}>{dialog.opts.message}</p>}
                        {dialog.opts.checkboxLabel && (
                            <label className={styles.confirmCheck}>
                                <input type="checkbox" checked={dialog.checked} onChange={(e) => setDialog({ ...dialog, checked: e.target.checked })} />
                                {dialog.opts.checkboxLabel}
                            </label>
                        )}
                        <div className={styles.confirmActions}>
                            <button className={styles.btnGhost} onClick={() => close(false)}>Cancel</button>
                            <button autoFocus className={dialog.opts.danger ? styles.btnDanger : styles.btnPrimary} onClick={() => close(true)}>
                                {dialog.opts.confirmText || 'Confirm'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AdminUIContext.Provider>
    );
}

// Placeholder rows shown while a table loads
export function SkeletonRows({ cols, rows = 6 }) {
    return Array.from({ length: rows }, (_, r) => (
        <tr key={r}>
            {Array.from({ length: cols }, (_, c) => (
                <td key={c} style={{ padding: '16px 24px' }}>
                    <span className={styles.skeleton} style={{ width: `${50 + ((r * 7 + c * 13) % 40)}%` }} />
                </td>
            ))}
        </tr>
    ));
}

export function Skeleton({ width = '100%', height = 14, style }) {
    return <span className={styles.skeleton} style={{ width, height, ...style }} />;
}

// Segmented control used for quick filters
export function Tabs({ options, value, onChange }) {
    return (
        <div className={styles.tabs} role="tablist">
            {options.map((o) => (
                <button
                    key={o.value}
                    role="tab"
                    aria-selected={value === o.value}
                    className={`${styles.tab} ${value === o.value ? styles.tabActive : ''}`}
                    onClick={() => onChange(o.value)}
                >
                    {o.label}
                </button>
            ))}
        </div>
    );
}
