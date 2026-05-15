import styles from './ModelDropdown.module.css'
import { MODELS } from '../lib/models'

export default function ModelDropdown({ provider, value, onChange }) {
  const models = MODELS[provider] || []

  return (
    <div className={styles.wrapper}>
      {models.map(m => (
        <button
          key={m.id}
          type="button"
          className={[styles.item, value === m.id ? styles.active : ''].join(' ')}
          onClick={() => onChange(m.id)}
        >
          <div className={styles.left}>
            <span className={styles.label}>{m.label}</span>
            <span className={styles.desc}>{m.description}</span>
          </div>
          {m.tag && <span className={styles.tag}>{m.tag}</span>}
          <span className={styles.radio}>{value === m.id ? '●' : '○'}</span>
        </button>
      ))}
    </div>
  )
}
