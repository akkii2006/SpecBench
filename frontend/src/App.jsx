import { BrowserRouter, Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { StoreProvider } from './store/useStore'
import Setup from './screens/Setup'
import ModelSpec from './screens/ModelSpec'
import DatasetConfig from './screens/DatasetConfig'
import EvalSuite from './screens/EvalSuite'
import Scoring from './screens/Scoring'
import Report from './screens/Report'
import Diff from './screens/Diff'
import SettingsPanel from './components/SettingsPanel'
import styles from './App.module.css'

function Nav({ onSettings }) {
  const location = useLocation()
  const navigate = useNavigate()
  const isSetup = location.pathname === '/'

  if (isSetup) return null

  const steps = [
    { path: '/spec', label: 'Spec' },
    { path: '/dataset', label: 'Dataset' },
    { path: '/suite', label: 'Suite' },
    { path: '/scoring', label: 'Scoring' },
    { path: '/report', label: 'Report' }
  ]

  const isDiff = location.pathname === '/diff'

  return (
    <nav className={styles.nav}>
      <button className={styles.navLogo} onClick={() => navigate('/spec')}>
        SpecBench
      </button>
      <div className={styles.steps}>
        {steps.map(s => (
          <span
            key={s.path}
            className={[
              styles.stepLabel,
              location.pathname === s.path ? styles.stepActive : ''
            ].join(' ')}
          >
            {s.label}
          </span>
        ))}
      </div>
      <div className={styles.navRight}>
        <button
          className={[styles.diffBtn, isDiff ? styles.diffActive : ''].join(' ')}
          onClick={() => navigate('/diff')}
        >
          Diff
        </button>
        <button className={styles.settingsBtn} onClick={onSettings}>
          Settings
        </button>
      </div>
    </nav>
  )
}

function AppInner() {
  const [settingsOpen, setSettingsOpen] = useState(false)

  return (
    <div className={styles.app}>
      <Nav onSettings={() => setSettingsOpen(true)} />
      {settingsOpen && <SettingsPanel onClose={() => setSettingsOpen(false)} />}
      <main className={styles.main}>
        <Routes>
          <Route path="/" element={<Setup />} />
          <Route path="/spec" element={<ModelSpec />} />
          <Route path="/dataset" element={<DatasetConfig />} />
          <Route path="/suite" element={<EvalSuite />} />
          <Route path="/scoring" element={<Scoring />} />
          <Route path="/report" element={<Report />} />
          <Route path="/diff" element={<Diff />} />
        </Routes>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <AppInner />
      </StoreProvider>
    </BrowserRouter>
  )
}
