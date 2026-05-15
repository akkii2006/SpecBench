import { Router } from 'express'
import { validateBase } from '../middleware/validate.js'
import { callLLM, parseJSON, regeneratePrompt, generateSampleCodePrompt } from '../lib/prompts.js'

const router = Router()

router.post('/', validateBase, async (req, res, next) => {
  try {
    const { provider, model, apiKey, axis, modelDescription, type, datasetConfig } = req.body
    if (!axis || !modelDescription || !type) {
      return res.status(400).json({ message: 'axis, modelDescription and type are required.' })
    }

    const prompt = regeneratePrompt({ axis, modelDescription, type, datasetConfig })
    const raw = await callLLM({ provider, model, apiKey, prompt })
    const item = parseJSON(raw)

    const codePrompt = generateSampleCodePrompt({ axis, promptText: item.prompt, promptId: item.id })
    let sampleCode = ''
    try {
      sampleCode = await callLLM({ provider, model, apiKey, prompt: codePrompt })
      sampleCode = sampleCode.replace(/```python/gi, '').replace(/```/g, '').trim()
    } catch (_) {
      sampleCode = `# TODO: run this prompt against your model\nprompt = """${item.prompt}"""\noutput = run_eval(prompt)\nprint(output)`
    }

    res.json({ ...item, sampleCode })
  } catch (err) { next(err) }
})

export default router
