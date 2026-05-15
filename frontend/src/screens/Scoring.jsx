import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styles from './Scoring.module.css'
import Button from '../components/Button'
import { useStore } from '../store/useStore'
import { score } from '../lib/api'

export default function Scoring() {
  const navigate = useNavigate()
  const { provider, model, apiKey, evalSuite, setReport } = useStore()
  const [outputs, setOutputs] = useState({})
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(null)
  const [error, setError] = useState(null)

  function handleOutputChange(id, value) {
    setOutputs(prev => ({ ...prev, [id]: value }))
  }

  function handleFileUpload(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => {
      try {
        const data = JSON.parse(ev.target.result)
        setOutputs(data)
      } catch {
        setError('Invalid JSON file. Expected an object mapping prompt IDs to model outputs.')
      }
    }
    reader.readAsText(file)
  }

  async function handleScore() {
    const filled = evalSuite.filter(item => outputs[item.id]?.trim())
    if (filled.length === 0) {
      setError('Paste at least one model output to score.')
      return
    }

    setLoading(true)
    setError(null)
    const results = []

    for (let i = 0; i < filled.length; i++) {
      const item = filled[i]
      setProgress(`Scoring ${i + 1} of ${filled.length}...`)
      try {
        const res = await score({
          provider, model, apiKey,
          prompt: item.prompt,
          rubricGood: item.rubricGood,
          rubricBad: item.rubricBad,
          modelOutput: outputs[item.id]
        })
        results.push({ ...item, score: res.score, reasoning: res.reasoning })
      } catch (e) {
        results.push({ ...item, score: null, reasoning: 'Scoring failed: ' + e.message })
      }
    }

    const axisGroups = {}
    for (const r of results) {
      if (!axisGroups[r.axis]) axisGroups[r.axis] = []
      axisGroups[r.axis].push(r)
    }

    const axisScores = Object.entries(axisGroups).map(([axis, items]) => {
      const valid = items.filter(i => i.score !== null)
      const avg = valid.length > 0 ? valid.reduce((s, i) => s + i.score, 0) / valid.length : 0
      return { axis, avg, items }
    })

    const weakest = axisScores.reduce((min, a) => a.avg < min.avg ? a : min, axisScores[0])

    setReport({ axisScores, weakest: weakest.axis, results })
    navigate('/report')
  }

  const filledCount = evalSuite.filter(item => outputs[item.id]?.trim()).length

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.top}>
          <div className={styles.step}>04 / 05</div>
          <h2 className={styles.heading}>Score Your Model</h2>
          <p className={styles.sub}>
            Paste your model's output for each prompt below. Or upload a JSON file mapping prompt IDs to outputs.
          </p>
        </div>

        <div className={styles.upload}>
          <label className={styles.uploadLabel}>
            <span>Upload JSON batch file</span>
            <input type="file" accept=".json" onChange={handleFileUpload} className={styles.fileInput} />
            <span className={styles.uploadBtn}>Choose File</span>
          </label>
          <span className={styles.uploadNote}>Format: {"{ \"prompt_id\": \"model output\", ... }"}</span>
        </div>

        <div className={styles.divider}>
          <span>or paste outputs manually</span>
        </div>

        <div className={styles.prompts}>
          {evalSuite.map((item, i) => (
            <div key={item.id} className={styles.promptBlock}>
              <div className={styles.promptHeader}>
                <span className={styles.promptNum}>{String(i + 1).padStart(2, '0')}</span>
                <span className={[styles.badge, styles[item.type]].join(' ')}>
                  {item.type.replace('_', ' ')}
                </span>
                <span className={styles.axis}>{item.axis}</span>
                <span className={styles.promptId}>ID: {item.id}</span>
              </div>
              <p className={styles.promptText}>{item.prompt}</p>
              <textarea
                className={styles.textarea}
                value={outputs[item.id] || ''}
                onChange={e => handleOutputChange(item.id, e.target.value)}
                placeholder="Paste your model's output here"
                rows={3}
              />
            </div>
          ))}
        </div>

        {error && <p className={styles.error}>{error}</p>}
        {progress && <p className={styles.status}>{progress}</p>}

        <div className={styles.actions}>
          <span className={styles.filled}>{filledCount} of {evalSuite.length} filled</span>
          <Button onClick={handleScore} disabled={loading || filledCount === 0}>
            {loading ? progress || 'Scoring...' : 'Run Scoring'}
          </Button>
        </div>
      </div>
    </div>
  )
}
