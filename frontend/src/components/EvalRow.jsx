import { useState } from 'react'
import CodeBlock from './CodeBlock'
import styles from './EvalRow.module.css'
import { regeneratePrompt } from '../lib/api'
import { useStore } from '../store/useStore'

const TYPE_LABELS = {
  standard: 'Standard',
  adversarial: 'Adversarial',
  edge_case: 'Edge Case'
}

export default function EvalRow({ item, index, onDelete, onReplace }) {
  const { provider, model, apiKey, datasetConfig } = useStore()
  const [open, setOpen] = useState(false)
  const [regenerating, setRegenerating] = useState(false)

  async function handleRegenerate() {
    setRegenerating(true)
    try {
      const modelDescription = sessionStorage.getItem('sb_model_description') || ''
      const newItem = await regeneratePrompt({
        provider, model, apiKey,
        axis: item.axis,
        modelDescription,
        type: item.type,
        datasetConfig
      })
      onReplace(item.id, newItem)
    } catch (e) {
      console.error('Regenerate failed:', e.message)
    } finally {
      setRegenerating(false)
    }
  }

  return (
    <div className={styles.row}>
      <div className={styles.top}>
        <span className={styles.index}>{String(index + 1).padStart(2, '0')}</span>
        <span className={[styles.badge, styles[item.type]].join(' ')}>
          {TYPE_LABELS[item.type] || item.type}
        </span>
        <p className={styles.prompt}>{item.prompt}</p>
        <div className={styles.actions}>
          <button className={styles.toggle} onClick={() => setOpen(o => !o)}>
            {open ? 'Hide Code' : 'Sample Code'}
          </button>
          <button className={styles.regen} onClick={handleRegenerate} disabled={regenerating}>
            {regenerating ? '...' : 'Regenerate'}
          </button>
          <button className={styles.delete} onClick={() => onDelete(item.id)}>
            Remove
          </button>
        </div>
      </div>
      {open && (
        <div className={styles.code}>
          <CodeBlock code={item.sampleCode} language="python" />
        </div>
      )}
    </div>
  )
}
