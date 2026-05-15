import { useState } from 'react'
import styles from './SettingsPanel.module.css'
import ProviderToggle from './ProviderToggle'
import ModelDropdown from './ModelDropdown'
import Button from './Button'
import { useStore } from '../store/useStore.jsx'
import { saveConfig, clearConfig } from '../lib/storage'
import { MODELS } from '../lib/models'

export default function SettingsPanel({ onClose }) {
  const { provider, setProvider, model, setModel, apiKey, setApiKey } = useStore()
  const [localProvider, setLocalProvider] = useState(provider)
  const [localModel, setLocalModel] = useState(model)
  const [localKey, setLocalKey] = useState(apiKey)
  const [showKey, setShowKey] = useState(false)

  function handleProviderChange(p) {
    setLocalProvider(p)
    setLocalModel(MODELS[p][0].id)
  }

  function handleSave() {
    setProvider(localProvider)
    setModel(localModel)
    setApiKey(localKey)
    saveConfig({ provider: localProvider, model: localModel, apiKey: localKey })
    onClose()
  }

  function handleClear() {
    clearConfig()
    setProvider('gemini')
    setModel('gemini-3.1-flash-lite')
    setApiKey('')
    onClose()
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.panel} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <span className={styles.title}>Settings</span>
          <button className={styles.close} onClick={onClose}>Close</button>
        </div>

        <div className={styles.body}>
          <div className={styles.field}>
            <label className={styles.label}>Provider</label>
            <ProviderToggle value={localProvider} onChange={handleProviderChange} />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Model</label>
            <ModelDropdown provider={localProvider} value={localModel} onChange={setLocalModel} />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>API Key</label>
            <div className={styles.keyRow}>
              <input
                type={showKey ? 'text' : 'password'}
                className={styles.input}
                value={localKey}
                onChange={e => setLocalKey(e.target.value)}
                placeholder="Paste your API key"
              />
              <button className={styles.showBtn} onClick={() => setShowKey(s => !s)}>
                {showKey ? 'Hide' : 'Show'}
              </button>
            </div>
            <p className={styles.note}>Stored locally. Never sent to our servers.</p>
          </div>
        </div>

        <div className={styles.footer}>
          <Button variant="danger" onClick={handleClear}>Clear Key and Reset</Button>
          <Button variant="primary" onClick={handleSave}>Save</Button>
        </div>
      </div>
    </div>
  )
}
