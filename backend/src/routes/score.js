import { Router } from 'express'
import { validateBase } from '../middleware/validate.js'
import { callLLM, parseJSON, scorePrompt } from '../lib/prompts.js'

const router = Router()

router.post('/', validateBase, async (req, res, next) => {
  try {
    const { provider, model, apiKey, prompt, rubricGood, rubricBad, modelOutput } = req.body

    if (!prompt || !modelOutput) {
      return res.status(400).json({ message: 'prompt and modelOutput are required.' })
    }

    const llmPrompt = scorePrompt({ prompt, rubricGood, rubricBad, modelOutput })
    const raw = await callLLM({ provider, model, apiKey, prompt: llmPrompt })
    const result = parseJSON(raw)

    if (typeof result.score !== 'number') {
      return res.status(500).json({ message: 'Model returned an invalid score response.' })
    }

    res.json({
      score: result.score,
      reasoning: result.reasoning || '',
      recommendation: result.recommendation || ''
    })
  } catch (err) {
    next(err)
  }
})

export default router
