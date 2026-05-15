import { Router } from 'express'
import { validateBase } from '../middleware/validate.js'
import { callLLM, parseJSON, generatePrompt, generateSampleCodePrompt } from '../lib/prompts.js'

const router = Router()

// Formula: workers = min(5, ceil(promptsPerAxis / 10)), min 1
function workerCount(promptsPerAxis) {
  return Math.min(5, Math.max(1, Math.ceil(promptsPerAxis / 10)))
}

async function generateBatch({ provider, model, apiKey, axis, modelDescription, datasetConfig, axisCount, batchSize }) {
  const prompt = generatePrompt({ axis, modelDescription, datasetConfig, axisCount, overrideCount: batchSize })
  const raw = await callLLM({ provider, model, apiKey, prompt })
  const prompts = parseJSON(raw)
  return Array.isArray(prompts) ? prompts : []
}

function deduplicate(prompts) {
  const seen = new Set()
  return prompts.filter(item => {
    const key = item.prompt?.trim().toLowerCase().slice(0, 80)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

router.post('/', validateBase, async (req, res, next) => {
  try {
    const { provider, model, apiKey, axes, modelDescription, datasetConfig, totalAxes } = req.body

    if (!Array.isArray(axes) || axes.length === 0) {
      return res.status(400).json({ message: 'axes must be a non-empty array.' })
    }

    if (!modelDescription || !modelDescription.trim()) {
      return res.status(400).json({ message: 'modelDescription is required.' })
    }

    const axisCount = totalAxes || axes.length
    const totalPrompts = parseInt(datasetConfig?.evalPromptCount) || 25
    const promptsPerAxis = Math.max(3, Math.ceil(totalPrompts / axisCount))
    const workers = workerCount(promptsPerAxis)
    const batchSize = Math.ceil(promptsPerAxis / workers)

    const evalSuite = []

    for (const axis of axes) {
      // Run workers in parallel, each generating a batch
      const workerPromises = Array.from({ length: workers }, () =>
        generateBatch({ provider, model, apiKey, axis, modelDescription, datasetConfig, axisCount, batchSize })
          .catch(() => [])
      )

      let batches = await Promise.all(workerPromises)
      let combined = deduplicate(batches.flat())

      // If short after dedup, generate one more batch to fill the gap
      if (combined.length < promptsPerAxis) {
        const shortfall = promptsPerAxis - combined.length
        try {
          const extra = await generateBatch({ provider, model, apiKey, axis, modelDescription, datasetConfig, axisCount, batchSize: shortfall })
          combined = deduplicate([...combined, ...extra])
        } catch (_) {}
      }

      // Trim to exact target
      combined = combined.slice(0, promptsPerAxis)

      // Generate sample code for each prompt in parallel
      const withCode = await Promise.all(combined.map(async item => {
        const codePrompt = generateSampleCodePrompt({
          axis: axis.name,
          promptText: item.prompt,
          promptId: item.id
        })
        let sampleCode = ''
        try {
          sampleCode = await callLLM({ provider, model, apiKey, prompt: codePrompt })
          sampleCode = sampleCode.replace(/```python/gi, '').replace(/```/g, '').trim()
        } catch (_) {
          sampleCode = `# TODO: run this prompt against your model\nprompt = """${item.prompt}"""\noutput = run_eval(prompt)\nprint(output)`
        }
        return { ...item, sampleCode }
      }))

      evalSuite.push(...withCode)
    }

    res.json({ evalSuite })
  } catch (err) {
    next(err)
  }
})

export default router
