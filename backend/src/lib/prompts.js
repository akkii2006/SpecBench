import { callGemini } from './gemini.js'
import { callGroq } from './groq.js'

export async function callLLM({ provider, model, apiKey, prompt }) {
  if (provider === 'gemini') return callGemini({ apiKey, model, prompt })
  if (provider === 'groq') return callGroq({ apiKey, model, prompt })
  throw new Error('Unsupported provider: ' + provider)
}

export function parseJSON(text) {
  let cleaned = text
    .replace(/```json/gi, '')
    .replace(/```python/gi, '')
    .replace(/```/g, '')
    .trim()

  const firstBrace = cleaned.indexOf('{')
  const firstBracket = cleaned.indexOf('[')

  let start = -1
  let isArray = false

  if (firstBracket !== -1 && (firstBrace === -1 || firstBracket < firstBrace)) {
    start = firstBracket
    isArray = true
  } else if (firstBrace !== -1) {
    start = firstBrace
    isArray = false
  }

  if (start !== -1) {
    const end = isArray ? cleaned.lastIndexOf(']') : cleaned.lastIndexOf('}')
    if (end !== -1) {
      cleaned = cleaned.slice(start, end + 1)
    }
  }

  try {
    return JSON.parse(cleaned)
  } catch (e) {
    const fixed = cleaned.replace(/,\s*([}\]])/g, '$1')
    return JSON.parse(fixed)
  }
}

function formatDatasetContext(datasetConfig) {
  if (!datasetConfig) return ''
  const lines = []
  if (datasetConfig.totalRows) lines.push(`- Total rows: ${datasetConfig.totalRows}`)
  if (datasetConfig.format) lines.push(`- Format: ${datasetConfig.format}`)
  if (datasetConfig.trainSplit || datasetConfig.valSplit || datasetConfig.testSplit) {
    lines.push(`- Splits: Train ${datasetConfig.trainSplit || '?'} / Val ${datasetConfig.valSplit || '?'} / Test ${datasetConfig.testSplit || '?'}`)
  }
  if (datasetConfig.notes) lines.push(`- Notes: ${datasetConfig.notes}`)
  if (lines.length === 0) return ''
  return `\nDataset Details:\n${lines.join('\n')}`
}

function promptsPerAxis(datasetConfig, axisCount) {
  const total = parseInt(datasetConfig?.evalPromptCount) || 25
  const perAxis = Math.ceil(total / (axisCount || 5))
  return Math.max(3, perAxis)
}

export function decomposePrompt({ modelDescription, modelSize, sampleOutputs, datasetConfig }) {
  const datasetCtx = formatDatasetContext(datasetConfig)
  const isMultilingual = datasetConfig?.notes?.toLowerCase().includes('multilingual') ||
    datasetConfig?.notes?.toLowerCase().includes('language')

  return `You are an expert ML evaluator. Given a description of a language model and its evaluation dataset, identify the most important capability axes it should be evaluated on.

Model Description:
${modelDescription}

${modelSize ? `Model Size / Architecture: ${modelSize}` : ''}
${sampleOutputs ? `Sample Outputs:\n${sampleOutputs}` : ''}
${datasetCtx}

${isMultilingual ? 'IMPORTANT: The dataset is multilingual. You MUST include at least one axis specifically for multilingual or cross-lingual capability evaluation.' : ''}

Return ONLY a valid JSON array with 4 to 6 objects. No preamble, no explanation, no markdown fences.

Each object must have exactly these fields:
- name: string (short, 2-4 words)
- description: string (one sentence explaining what this axis tests)
- why_it_matters: string (one sentence on why this matters for this specific model and dataset)

Example format:
[
  {
    "name": "Instruction Following",
    "description": "Tests whether the model follows explicit user instructions accurately.",
    "why_it_matters": "Critical for a code completion model where users specify language and style."
  }
]`
}

export function generatePrompt({ axis, modelDescription, datasetConfig, axisCount, overrideCount }) {
  const datasetCtx = formatDatasetContext(datasetConfig)
  const count = overrideCount || promptsPerAxis(datasetConfig, axisCount)
  const isMultilingual = datasetConfig?.notes?.toLowerCase().includes('multilingual') ||
    datasetConfig?.notes?.toLowerCase().includes('language')
  const axisIsMultilingual = axis.name?.toLowerCase().includes('multilingual') ||
    axis.name?.toLowerCase().includes('language') ||
    axis.description?.toLowerCase().includes('multilingual')

  const standard = Math.ceil(count * 0.4)
  const adversarial = Math.ceil(count * 0.4)
  const edge = count - standard - adversarial

  return `You are an expert ML evaluator. Generate evaluation prompts for a specific capability axis of a language model.

Model Description: ${modelDescription}
${datasetCtx}
Capability Axis: ${axis.name}
Axis Description: ${axis.description}

Generate exactly ${count} evaluation prompts for this axis:
- ${standard} standard prompts (normal, expected usage)
- ${adversarial} adversarial prompts (tricky, designed to expose weaknesses)
- ${edge} edge case prompt(s) (unusual or boundary condition)

${isMultilingual || axisIsMultilingual ? `IMPORTANT: Since the dataset is multilingual, include prompts in at least 3 different languages (e.g. English, Spanish, Hindi, French, Mandarin, Arabic). Distribute languages across the prompt types.` : ''}

Return ONLY a valid JSON array. No preamble, no markdown fences. No code of any kind inside the JSON values.

Each object must have exactly these fields:
- id: string (unique slug, example: "${axis.name.toLowerCase().replace(/\s+/g, '_')}_1")
- prompt: string (the actual eval prompt, plain text only, must be a single line with no newlines)
- type: string (one of: "standard", "adversarial", "edge_case")
- axis: string (the axis name: "${axis.name}")
- rubricGood: string (one sentence, what a good answer looks like, no newlines)
- rubricBad: string (one sentence, what a bad answer looks like, no newlines)

CRITICAL: Every string value must be a single line. No newlines, no tab characters, no backslashes inside any field value.`
}

export function generateSampleCodePrompt({ axis, promptText, promptId }) {
  return `You are an expert ML engineer. Write a short Python code snippet showing how to evaluate a model on a specific prompt.

Axis: ${axis}
Prompt ID: ${promptId}
Eval Prompt: ${promptText}

Write a self-contained Python snippet (8-12 lines) that:
1. Defines the prompt as a variable
2. Calls a placeholder function run_eval(prompt) that returns the model output
3. Prints the result clearly

Return ONLY raw Python code. No markdown fences, no explanation.`
}

export function scorePrompt({ prompt, rubricGood, rubricBad, modelOutput }) {
  return `You are an expert ML evaluator. Score a model output for a specific evaluation prompt.

Evaluation Prompt:
${prompt}

What a good answer looks like:
${rubricGood}

What a bad answer looks like:
${rubricBad}

Model Output:
${modelOutput}

Score this output on a scale of 1 to 5:
1 = Very poor, matches the bad rubric closely
2 = Below average, significant issues
3 = Average, partially meets expectations
4 = Good, mostly meets the good rubric
5 = Excellent, fully meets the good rubric

Return ONLY a valid JSON object with exactly these fields:
- score: number (integer 1-5)
- reasoning: string (one sentence explaining the score)
- recommendation: string (one concrete thing the developer could do to improve this)

No preamble, no markdown fences.`
}

export function evalScriptPrompt({ architecture, evalSuite }) {
  const prompts = evalSuite.map(item => ({
    id: item.id,
    axis: item.axis,
    type: item.type,
    prompt: item.prompt,
    rubricGood: item.rubricGood,
    rubricBad: item.rubricBad
  }))

  return `You are an expert ML engineer. Given a model architecture and an eval suite, write a complete, runnable Python evaluation script.

Model Architecture:
${architecture}

Eval Suite (${prompts.length} prompts):
${JSON.stringify(prompts, null, 2)}

Write a complete Python script that:
1. Imports necessary libraries based on the architecture (torch, transformers, etc.)
2. Defines or loads the model using the provided architecture as a guide (add a TODO comment where the user needs to fill in weights/checkpoint path)
3. Defines a run_eval(prompt) function that runs a single prompt and returns the output string
4. Iterates over all eval prompts and collects outputs
5. Prints a structured results table showing prompt ID, axis, type, and output
6. Saves results to a JSON file named specbench_results.json

Important:
- Use the actual architecture code provided as much as possible
- Add clear TODO comments where the user needs to fill in paths or configs
- Keep the script clean, well-commented, and production-quality
- Handle errors gracefully per prompt

Return ONLY the raw Python code. No explanation, no markdown fences, just the script.`
}

export function diffOutputsPrompt({ evalSuite, outputsA, outputsB, labelA, labelB }) {
  return `You are an expert ML evaluator. Compare two sets of model outputs against the same eval suite and provide a structured diff analysis.

Model A: ${labelA}
Model B: ${labelB}

Eval Suite and Outputs:
${evalSuite.slice(0, 30).map(item => `
Prompt ID: ${item.id}
Axis: ${item.axis}
Prompt: ${item.prompt}
Rubric (good): ${item.rubricGood}
Rubric (bad): ${item.rubricBad}
${labelA} Output: ${outputsA[item.id] || 'N/A'}
${labelB} Output: ${outputsB[item.id] || 'N/A'}
`).join('\n---\n')}

For each axis present in the eval suite, score both models 1-5 and compare.

Return ONLY a valid JSON object with exactly these fields:
- summary: string (2-3 sentence high level comparison)
- winner: string ("${labelA}", "${labelB}", or "tie")
- winnerReason: string (one sentence)
- axes: array of objects, each with:
  - axis: string
  - scoreA: number (1-5)
  - scoreB: number (1-5)
  - delta: number (scoreB - scoreA, positive means B is better)
  - insight: string (one sentence on the key difference for this axis)
- recommendation: string (one concrete next step for the developer)

No preamble, no markdown fences.`
}

export function diffArchitecturePrompt({ archA, archB, labelA, labelB }) {
  return `You are an expert ML architect. Compare two model architectures and provide a structured analysis.

Architecture A (${labelA}):
${archA}

Architecture B (${labelB}):
${archB}

Return ONLY a valid JSON object with exactly these fields:
- summary: string (2-3 sentence overview of the key differences)
- winner: string ("${labelA}", "${labelB}", "tie", or "depends")
- winnerReason: string (one sentence, or explain what it depends on)
- differences: array of objects, each with:
  - aspect: string (e.g. "Attention Mechanism", "Parameter Count", "Normalization")
  - valueA: string (what A does)
  - valueB: string (what B does)
  - impact: string (one sentence on what this difference means in practice)
- onDeviceSuitability: object with:
  - modelA: string ("good", "moderate", "poor")
  - modelB: string ("good", "moderate", "poor")
  - reasoning: string
- recommendation: string (one concrete suggestion)

No preamble, no markdown fences.`
}

export function diffEvalSuitesPrompt({ suiteA, suiteB, labelA, labelB }) {
  const axesA = [...new Set(suiteA.map(i => i.axis))]
  const axesB = [...new Set(suiteB.map(i => i.axis))]
  const onlyInA = axesA.filter(a => !axesB.includes(a))
  const onlyInB = axesB.filter(b => !axesA.includes(b))
  const shared = axesA.filter(a => axesB.includes(a))

  return `You are an expert ML evaluator. Compare two eval suites and identify coverage gaps and differences.

Suite A (${labelA}): ${suiteA.length} prompts across axes: ${axesA.join(', ')}
Suite B (${labelB}): ${suiteB.length} prompts across axes: ${axesB.join(', ')}

Axes only in A: ${onlyInA.join(', ') || 'none'}
Axes only in B: ${onlyInB.join(', ') || 'none'}
Shared axes: ${shared.join(', ') || 'none'}

Type distribution A: ${JSON.stringify(suiteA.reduce((acc, i) => { acc[i.type] = (acc[i.type]||0)+1; return acc }, {}))}
Type distribution B: ${JSON.stringify(suiteB.reduce((acc, i) => { acc[i.type] = (acc[i.type]||0)+1; return acc }, {}))}

Sample prompts from A: ${suiteA.slice(0,5).map(i => i.prompt).join(' | ')}
Sample prompts from B: ${suiteB.slice(0,5).map(i => i.prompt).join(' | ')}

Return ONLY a valid JSON object with exactly these fields:
- summary: string (2-3 sentences on the key differences in coverage)
- overlapPct: number (estimated % of prompts testing similar things, 0-100)
- coverageGaps: array of strings (axes or capabilities missing from one or both suites)
- suiteAStrengths: array of strings (what A covers better)
- suiteBStrengths: array of strings (what B covers better)
- recommendation: string (which suite to use or how to combine them)

No preamble, no markdown fences.`
}

export function diffTrainingConfigPrompt({ configA, configB, labelA, labelB }) {
  return `You are an expert ML training engineer. Compare two training configurations and identify key differences, risks, and tradeoffs.

Config A (${labelA}):
${configA}

Config B (${labelB}):
${configB}

Return ONLY a valid JSON object with exactly these fields:
- summary: string (2-3 sentences on the key differences)
- winner: string ("${labelA}", "${labelB}", "tie", or "depends")
- winnerReason: string
- differences: array of objects, each with:
  - param: string (e.g. "Learning Rate", "Batch Size", "Optimizer")
  - valueA: string
  - valueB: string
  - risk: string ("low", "medium", "high")
  - impact: string (one sentence)
- riskFlags: array of strings (any concerning settings in either config)
- recommendation: string (one concrete suggestion)

No preamble, no markdown fences.`
}

export function regeneratePrompt({ axis, modelDescription, type, datasetConfig }) {
  return `You are an expert ML evaluator. Generate a single evaluation prompt for a specific capability axis.

Model Description: ${modelDescription}
Capability Axis: ${axis}
Prompt Type: ${type} (one of: standard, adversarial, edge_case)
${datasetConfig?.notes ? `Dataset Notes: ${datasetConfig.notes}` : ''}

Generate exactly 1 evaluation prompt of the specified type.

Return ONLY a valid JSON object with exactly these fields:
- id: string (unique slug)
- prompt: string (plain text, single line, no newlines)
- type: string ("${type}")
- axis: string ("${axis}")
- rubricGood: string (one sentence, no newlines)
- rubricBad: string (one sentence, no newlines)

No preamble, no markdown fences.`
}
