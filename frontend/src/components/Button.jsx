import styles from './Button.module.css'

export default function Button({ children, onClick, variant = 'primary', disabled = false, type = 'button', fullWidth = false }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={[
        styles.btn,
        styles[variant],
        fullWidth ? styles.fullWidth : '',
        disabled ? styles.disabled : ''
      ].join(' ')}
    >
      {children}
    </button>
  )
}
