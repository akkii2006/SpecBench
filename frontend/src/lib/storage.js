const KEYS = {
  PROVIDER: 'sb_provider',
  MODEL: 'sb_model',
  API_KEY: 'sb_api_key'
}

export function saveConfig({ provider, model, apiKey }) {
  if (provider) localStorage.setItem(KEYS.PROVIDER, provider)
  if (model) localStorage.setItem(KEYS.MODEL, model)
  if (apiKey) localStorage.setItem(KEYS.API_KEY, apiKey)
}

export function loadConfig() {
  return {
    provider: localStorage.getItem(KEYS.PROVIDER) || null,
    model: localStorage.getItem(KEYS.MODEL) || null,
    apiKey: localStorage.getItem(KEYS.API_KEY) || null
  }
}

export function clearConfig() {
  localStorage.removeItem(KEYS.PROVIDER)
  localStorage.removeItem(KEYS.MODEL)
  localStorage.removeItem(KEYS.API_KEY)
}

export function isConfigured() {
  const { provider, model, apiKey } = loadConfig()
  return Boolean(provider && model && apiKey)
}
