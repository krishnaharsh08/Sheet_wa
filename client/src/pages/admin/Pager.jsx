import styles from './UserManagement.module.css';

export default function Pager({ page, pages, total, onChange }) {
    if (!pages || pages < 1) return null;
    return (
        <div className={styles.pager}>
            <span className={styles.muted}>{total} result{total === 1 ? '' : 's'}</span>
            <div className={styles.pagerButtons}>
                <button className={styles.pagerBtn} disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</button>
                <span className={styles.muted}>Page {page} of {pages}</span>
                <button className={styles.pagerBtn} disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</button>
            </div>
        </div>
    );
}
