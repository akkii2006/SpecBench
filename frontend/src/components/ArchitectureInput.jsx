import { useState } from 'react'
import styles from './ArchitectureInput.module.css'
import Button from './Button'
import CodeBlock from './CodeBlock'
import { generateEvalScript } from '../lib/api'
import { useStore } from '../store/useStore.jsx'

export default function ArchitectureInput({ evalSuite }) {
  const { provider, model, apiKey } = useStore()
  const [arch, setArch] = useState('')
  const [script, setScript] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleGenerate() {
    if (!arch.trim()) return
    setLoading(true)
    setError(null)
    try {
      const res = await generateEvalScript({ provider, model, apiKey, architecture: arch, evalSuite })
      setScript(res.script)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  function handleDownload() {
    const blob = new Blob([script], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'specbench_eval.py'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.label}>
        <span className={styles.title}>Model Architecture</span>
        <span className={styles.optional}>Optional</span>
      </div>
      <p className={styles.desc}>
        Paste your model architecture or forward pass code. SpecBench will generate a runnable eval script tailored to your implementation.
      </p>
      <textarea
        className={styles.textarea}
        value={arch}
        onChange={e => setArch(e.target.value)}
        placeholder="class MyTransformer(nn.Module): ..."
        rows={6}
      />
      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.actions}>
        <Button onClick={handleGenerate} disabled={loading || !arch.trim()} variant="secondary">
          {loading ? 'Generating...' : 'Generate Eval Script'}
        </Button>
        {script && (
          <Button onClick={handleDownload} variant="primary">
            Download .py
          </Button>
        )}
      </div>
      {script && (
        <div className={styles.preview}>
          <CodeBlock code={script} language="python" />
        </div>
      )}
    </div>
  )
}
