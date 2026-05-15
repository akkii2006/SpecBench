import styles from './DiffCard.module.css'

export default function DiffCard({ type, title, description, icon, onClick }) {
  return (
    <button className={styles.card} onClick={onClick}>
      <div className={styles.icon}>{icon}</div>
      <div className={styles.content}>
        <span className={styles.title}>{title}</span>
        <span className={styles.desc}>{description}</span>
      </div>
      <span className={styles.arrow}>→</span>
    </button>
  )
}
