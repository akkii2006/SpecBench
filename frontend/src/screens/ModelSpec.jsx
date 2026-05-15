import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styles from './ModelSpec.module.css'
import Button from '../components/Button'
import { useStore } from '../store/useStore'

export default function ModelSpec() {
  const navigate = useNavigate()
  const { setAxes, provider, model, apiKey } = useStore()
  const [description, setDescription] = useState('')
  const [modelSize, setModelSize] = useState('')
  const [sampleOutputs, setSampleOutputs] = useState('')
  const [error, setError] = useState(null)

  function handleNext() {
    if (!description.trim()) return
    // Store description in sessionStorage so DatasetConfig can access it
    sessionStorage.setItem('sb_model_description', description)
    sessionStorage.setItem('sb_model_size', modelSize)
    sessionStorage.setItem('sb_sample_outputs', sampleOutputs)
    navigate('/dataset')
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.top}>
          <div className={styles.step}>01 / 05</div>
          <h2 className={styles.heading}>Describe Your Model</h2>
          <p className={styles.sub}>
            Tell SpecBench what your model does. The more specific you are, the more targeted your eval suite will be.
          </p>
        </div>

        <div className={styles.fields}>
          <div className={styles.field}>
            <label className={styles.label}>Model Description *</label>
            <textarea
              className={styles.textarea}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="e.g. A small 120M parameter transformer trained for on-device code completion in Python and JavaScript. Target use case is autocomplete in a mobile IDE. Optimized for low latency inference."
              rows={5}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>
              Model Size / Architecture Family
              <span className={styles.optional}>Optional</span>
            </label>
            <input
              type="text"
              className={styles.input}
              value={modelSize}
              onChange={e => setModelSize(e.target.value)}
              placeholder="e.g. 120M params, decoder-only transformer, HRM-based reasoning"
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>
              Sample Outputs
              <span className={styles.optional}>Optional</span>
            </label>
            <textarea
              className={styles.textarea}
              value={sampleOutputs}
              onChange={e => setSampleOutputs(e.target.value)}
              placeholder="Paste 2-3 representative outputs from your model. Helps SpecBench calibrate the eval difficulty."
              rows={4}
            />
          </div>
        </div>

        {error && <p className={styles.error}>{error}</p>}

        <Button
          onClick={handleNext}
          disabled={!description.trim()}
          fullWidth
        >
          Next
        </Button>
      </div>
    </div>
  )
}
