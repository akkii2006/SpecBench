import styles from './ProviderToggle.module.css'
import { PROVIDERS, PROVIDER_LABELS } from '../lib/models'

export default function ProviderToggle({ value, onChange }) {
  return (
    <div className={styles.toggle}>
      {Object.values(PROVIDERS).map(p => (
        <button
          key={p}
          type="button"
          className={[styles.option, value === p ? styles.active : ''].join(' ')}
          onClick={() => onChange(p)}
        >
          {PROVIDER_LABELS[p]}
          {p === PROVIDERS.GEMINI && <span className={styles.rec}>Recommended</span>}
        </button>
      ))}
    </div>
  )
}
