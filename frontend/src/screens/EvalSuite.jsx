import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styles from './EvalSuite.module.css'
import EvalRow from '../components/EvalRow'
import ArchitectureInput from '../components/ArchitectureInput'
import Button from '../components/Button'
import { useStore } from '../store/useStore'

export default function EvalSuite() {
  const navigate = useNavigate()
  const { axes, evalSuite, setEvalSuite } = useStore()
  const [activeAxis, setActiveAxis] = useState('all')

  function handleReplace(id, newItem) {
    setEvalSuite(prev => prev.map(item => item.id === id ? { ...newItem } : item))
  }

  function handleDelete(id) {
    setEvalSuite(prev => prev.filter(item => item.id !== id))
  }

  function handleDownload() {
    const data = JSON.stringify(evalSuite, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'specbench_eval_suite.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const filtered = activeAxis === 'all'
    ? evalSuite
    : evalSuite.filter(item => item.axis === activeAxis)

  const axisNames = [...new Set(evalSuite.map(item => item.axis))]

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.top}>
          <div className={styles.step}>03 / 05</div>
          <div className={styles.titleRow}>
            <h2 className={styles.heading}>Eval Suite</h2>
            <span className={styles.count}>{evalSuite.length} prompts across {axisNames.length} axes</span>
          </div>
          <p className={styles.sub}>
            Review and trim your eval suite. Click Sample Code on any prompt to see how to run it against your model.
          </p>
        </div>

        <div className={styles.filters}>
          <button
            className={[styles.filter, activeAxis === 'all' ? styles.active : ''].join(' ')}
            onClick={() => setActiveAxis('all')}
          >
            All
          </button>
          {axisNames.map(name => (
            <button
              key={name}
              className={[styles.filter, activeAxis === name ? styles.active : ''].join(' ')}
              onClick={() => setActiveAxis(name)}
            >
              {name}
            </button>
          ))}
        </div>

        <div className={styles.table}>
          {filtered.length === 0 ? (
            <p className={styles.empty}>No prompts in this axis.</p>
          ) : (
            filtered.map((item, i) => (
              <EvalRow key={item.id} item={item} index={i} onDelete={handleDelete} onReplace={handleReplace} />
            ))
          )}
        </div>

        <div className={styles.scriptSection}>
          <div className={styles.scriptHeader}>
            <span className={styles.scriptTitle}>Eval Script Generation</span>
            <span className={styles.scriptSub}>Generate a runnable .py eval script before scoring. Paste your model architecture below.</span>
          </div>
          <ArchitectureInput evalSuite={evalSuite} />
        </div>

        <div className={styles.actions}>
          <Button variant="secondary" onClick={handleDownload}>
            Download JSON
          </Button>
          <Button onClick={() => navigate('/scoring')}>
            Proceed to Scoring
          </Button>
        </div>
      </div>
    </div>
  )
}
