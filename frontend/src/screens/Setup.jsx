import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styles from './Setup.module.css'
import ProviderToggle from '../components/ProviderToggle'
import ModelDropdown from '../components/ModelDropdown'
import Button from '../components/Button'
import { useStore } from '../store/useStore'
import { saveConfig } from '../lib/storage'
import { MODELS } from '../lib/models'

export default function Setup() {
  const navigate = useNavigate()
  const { provider, setProvider, model, setModel, apiKey, setApiKey } = useStore()
  const [showKey, setShowKey] = useState(false)
  const [error, setError] = useState(null)

  function handleProviderChange(p) {
    setProvider(p)
    setModel(MODELS[p][0].id)
  }

  function handleContinue() {
    if (!apiKey.trim()) {
      setError('An API key is required to continue.')
      return
    }
    saveConfig({ provider, model, apiKey })
    navigate('/spec')
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.logo}>SpecBench</h1>
          <p className={styles.tagline}>Custom eval suite generator for language models</p>
        </div>

        <div className={styles.card}>
          <div className={styles.section}>
            <label className={styles.label}>Provider</label>
            <ProviderToggle value={provider} onChange={handleProviderChange} />
          </div>

          <div className={styles.section}>
            <label className={styles.label}>Model</label>
            <ModelDropdown provider={provider} value={model} onChange={setModel} />
          </div>

          <div className={styles.section}>
            <label className={styles.label}>API Key</label>
            <div className={styles.keyRow}>
              <input
                type={showKey ? 'text' : 'password'}
                className={styles.input}
                value={apiKey}
                onChange={e => { setApiKey(e.target.value); setError(null) }}
                placeholder="Paste your API key"
                autoComplete="off"
              />
              <button className={styles.showBtn} onClick={() => setShowKey(s => !s)}>
                {showKey ? 'Hide' : 'Show'}
              </button>
            </div>
            <p className={styles.note}>Stored locally in your browser. Never sent to our servers.</p>
            {error && <p className={styles.error}>{error}</p>}
          </div>

          <Button onClick={handleContinue} fullWidth>
            Continue
          </Button>
        </div>

        <footer className={styles.footer}>
          <p>By Venkat Akhil Lakkapragada</p>
          <p>Activate AI Fellows Program Application - Summer 2026</p>
          <p>
            <a href="https://github.com/akkii2006" target="_blank" rel="noreferrer">github.com/akkii2006</a>
            &nbsp;&nbsp;/&nbsp;&nbsp;
            <a href="mailto:lvakhil06@gmail.com">lvakhil06@gmail.com</a>
          </p>
        </footer>
      </div>
    </div>
  )
}
