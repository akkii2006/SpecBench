import styles from './AxisCard.module.css'

export default function AxisCard({ axis, score, reasoning, recommendation, isWeakest }) {
  const pct = (score / 5) * 100

  return (
    <div className={[styles.card, isWeakest ? styles.weakest : ''].join(' ')}>
      <div className={styles.header}>
        <div className={styles.left}>
          <span className={styles.name}>{axis}</span>
          {isWeakest && <span className={styles.weakTag}>Weakest</span>}
        </div>
        <span className={styles.score}>{score.toFixed(1)} / 5</span>
      </div>

      <div className={styles.bar}>
        <div className={styles.fill} style={{ width: `${pct}%` }} />
      </div>

      {reasoning && (
        <p className={styles.reasoning}>{reasoning}</p>
      )}

      {recommendation && (
        <div className={styles.rec}>
          <span className={styles.recLabel}>Recommendation</span>
          <p className={styles.recText}>{recommendation}</p>
        </div>
      )}
    </div>
  )
}
