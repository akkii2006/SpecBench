import { Router } from 'express'
import { validateBase } from '../middleware/validate.js'
import { callLLM, parseJSON, decomposePrompt } from '../lib/prompts.js'

const router = Router()

router.post('/', validateBase, async (req, res, next) => {
  try {
    const { provider, model, apiKey, modelDescription, modelSize, sampleOutputs, datasetConfig } = req.body

    if (!modelDescription || !modelDescription.trim()) {
      return res.status(400).json({ message: 'modelDescription is required.' })
    }

    const prompt = decomposePrompt({ modelDescription, modelSize, sampleOutputs, datasetConfig })
    const raw = await callLLM({ provider, model, apiKey, prompt })
    const axes = parseJSON(raw)

    if (!Array.isArray(axes) || axes.length === 0) {
      return res.status(500).json({ message: 'Model returned an invalid axes response.' })
    }

    res.json({ axes })
  } catch (err) {
    next(err)
  }
})

export default router
