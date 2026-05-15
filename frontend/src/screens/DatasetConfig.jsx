import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styles from './DatasetConfig.module.css'
import Button from '../components/Button'
import { useStore } from '../store/useStore'
import { decompose, generate } from '../lib/api'

const FORMAT_OPTIONS = ['CSV', 'JSON', 'JSONL', 'Parquet', 'HuggingFace Dataset', 'Other']

export default function DatasetConfig() {
  const navigate = useNavigate()
  const { provider, model, apiKey, setAxes, setEvalSuite, datasetConfig, setDatasetConfig } = useStore()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [progress, setProgress] = useState(null)
  const [progressPct, setProgressPct] = useState(0)

  function handleChange(key, value) {
    setDatasetConfig(prev => ({ ...prev, [key]: value }))
  }

  async function handleGenerate() {
    setLoading(true)
    setError(null)
    setProgressPct(0)

    const modelDescription = sessionStorage.getItem('sb_model_description') || ''
    const modelSize = sessionStorage.getItem('sb_model_size') || ''
    const sampleOutputs = sessionStorage.getItem('sb_sample_outputs') || ''

    if (!modelDescription.trim()) {
      setError('Model description is missing. Please go back and fill in the model spec.')
      setLoading(false)
      return
    }

    try {
      setProgress('Identifying capability axes...')
      setProgressPct(10)

      const decomposeRes = await decompose({
        provider, model, apiKey,
        modelDescription,
        modelSize: modelSize || null,
        sampleOutputs: sampleOutputs || null,
        datasetConfig
      })

      const axes = decomposeRes.axes
      const totalAxes = axes.length
      setAxes(axes)
      setProgressPct(25)

      const allPrompts = []

      for (let i = 0; i < totalAxes; i++) {
        const axis = axes[i]
        setProgress(`Generating eval prompts for axis ${i + 1} of ${totalAxes}: ${axis.name}...`)
        setProgressPct(25 + Math.round(((i + 1) / totalAxes) * 70))

        const genRes = await generate({
          provider, model, apiKey,
          axes: [axis],
          modelDescription,
          datasetConfig,
          totalAxes  // pass total axis count so backend can divide correctly
        })

        if (genRes.evalSuite) {
          allPrompts.push(...genRes.evalSuite)
        }

        setEvalSuite([...allPrompts])
      }

      setProgressPct(100)
      setProgress('Done')
      navigate('/suite')
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
      setProgress(null)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.top}>
          <div className={styles.step}>02 / 05</div>
          <h2 className={styles.heading}>Dataset Configuration</h2>
          <p className={styles.sub}>
            Tell SpecBench about your eval setup so it can calibrate prompt count and coverage appropriately.
          </p>
        </div>

        <div className={styles.fields}>
          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label}>Number of Eval Prompts</label>
              <input
                type="number"
                className={styles.input}
                value={datasetConfig.evalPromptCount}
                onChange={e => handleChange('evalPromptCount', e.target.value)}
                placeholder="e.g. 100"
                min="5"
              />
              <span className={styles.hint}>Total prompts SpecBench will generate across all axes</span>
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Dataset Format</label>
              <select
                className={styles.select}
                value={datasetConfig.format}
                onChange={e => handleChange('format', e.target.value)}
              >
                <option value="">Select format</option>
                {FORMAT_OPTIONS.map(f => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.splitSection}>
            <label className={styles.label}>Train / Val / Test Split <span className={styles.optional}>Optional</span></label>
            <div className={styles.splitRow}>
              <div className={styles.splitField}>
                <span className={styles.splitLabel}>Train</span>
                <input
                  type="text"
                  className={styles.input}
                  value={datasetConfig.trainSplit}
                  onChange={e => handleChange('trainSplit', e.target.value)}
                  placeholder="e.g. 80%"
                />
              </div>
              <div className={styles.splitDivider}>/</div>
              <div className={styles.splitField}>
                <span className={styles.splitLabel}>Val</span>
                <input
                  type="text"
                  className={styles.input}
                  value={datasetConfig.valSplit}
                  onChange={e => handleChange('valSplit', e.target.value)}
                  placeholder="e.g. 10%"
                />
              </div>
              <div className={styles.splitDivider}>/</div>
              <div className={styles.splitField}>
                <span className={styles.splitLabel}>Test</span>
                <input
                  type="text"
                  className={styles.input}
                  value={datasetConfig.testSplit}
                  onChange={e => handleChange('testSplit', e.target.value)}
                  placeholder="e.g. 10%"
                />
              </div>
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>
              Additional Notes
              <span className={styles.optional}>Optional</span>
            </label>
            <textarea
              className={styles.textarea}
              value={datasetConfig.notes}
              onChange={e => handleChange('notes', e.target.value)}
              placeholder="e.g. Multilingual dataset, 12 languages. Class imbalance: 80% negative examples. Collected from production logs."
              rows={3}
            />
          </div>
        </div>

        {loading && (
          <div className={styles.progressWrapper}>
            <div className={styles.progressTop}>
              <span className={styles.progressLabel}>{progress}</span>
              <span className={styles.progressPct}>{progressPct}%</span>
            </div>
            <div className={styles.progressBar}>
              <div
                className={styles.progressFill}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {error && <p className={styles.error}>{error}</p>}

        <div className={styles.actions}>
          <Button variant="secondary" onClick={() => navigate('/spec')} disabled={loading}>
            Back
          </Button>
          <Button onClick={handleGenerate} disabled={loading}>
            {loading ? 'Generating...' : 'Generate Eval Suite'}
          </Button>
        </div>
      </div>
    </div>
  )
}
