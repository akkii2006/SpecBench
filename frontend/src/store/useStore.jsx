import { createContext, useContext, useState } from 'react'
import { loadConfig } from '../lib/storage'

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const config = loadConfig()

  const [provider, setProvider] = useState(config.provider || 'gemini')
  const [model, setModel] = useState(config.model || 'gemini-3.1-flash-lite')
  const [apiKey, setApiKey] = useState(config.apiKey || '')
  const [axes, setAxes] = useState([])
  const [evalSuite, setEvalSuite] = useState([])
  const [scores, setScores] = useState({})
  const [report, setReport] = useState(null)
  const [datasetConfig, setDatasetConfig] = useState({
    evalPromptCount: '',
    trainSplit: '',
    valSplit: '',
    testSplit: '',
    format: '',
    notes: ''
  })

  return (
    <StoreContext.Provider value={{
      provider, setProvider,
      model, setModel,
      apiKey, setApiKey,
      axes, setAxes,
      evalSuite, setEvalSuite,
      scores, setScores,
      report, setReport,
      datasetConfig, setDatasetConfig
    }}>
      {children}
    </StoreContext.Provider>
  )
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}
