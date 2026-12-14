import styles from './studio.module.css';

export default function StudioLoading() {
 return <div className={styles.studioLoading} role="status" aria-live="polite">
  <span className={styles.studioSpinner} aria-hidden="true" />
  <span>Loading…</span>
 </div>;
}
