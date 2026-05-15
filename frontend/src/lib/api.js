const BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000'

async function post(endpoint, body) {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Request failed' }))
    throw new Error(error.message || `HTTP ${res.status}`)
  }

  return res.json()
}

export async function decompose({ provider, model, apiKey, modelDescription, modelSize, sampleOutputs, datasetConfig }) {
  return post('/decompose', { provider, model, apiKey, modelDescription, modelSize, sampleOutputs, datasetConfig })
}

export async function generate({ provider, model, apiKey, axes, modelDescription, datasetConfig, totalAxes }) {
  return post("/generate", { provider, model, apiKey, axes, modelDescription, datasetConfig, totalAxes })
}

export async function score({ provider, model, apiKey, prompt, rubricGood, rubricBad, modelOutput }) {
  return post('/score', { provider, model, apiKey, prompt, rubricGood, rubricBad, modelOutput })
}

export async function generateEvalScript({ provider, model, apiKey, architecture, evalSuite }) {
  return post('/evalscript', { provider, model, apiKey, architecture, evalSuite })
}

export async function diffOutputs({ provider, model, apiKey, evalSuite, outputsA, outputsB, labelA, labelB }) {
  return post('/diff/outputs', { provider, model, apiKey, evalSuite, outputsA, outputsB, labelA, labelB })
}

export async function diffArchitecture({ provider, model, apiKey, archA, archB, labelA, labelB }) {
  return post('/diff/architecture', { provider, model, apiKey, archA, archB, labelA, labelB })
}

export async function diffSuites({ provider, model, apiKey, suiteA, suiteB, labelA, labelB }) {
  return post('/diff/suites', { provider, model, apiKey, suiteA, suiteB, labelA, labelB })
}

export async function diffTraining({ provider, model, apiKey, configA, configB, labelA, labelB }) {
  return post('/diff/training', { provider, model, apiKey, configA, configB, labelA, labelB })
}

export async function regeneratePrompt({ provider, model, apiKey, axis, modelDescription, type, datasetConfig }) {
  return post('/regenerate', { provider, model, apiKey, axis, modelDescription, type, datasetConfig })
}
