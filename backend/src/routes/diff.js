import { Router } from 'express'
import { validateBase } from '../middleware/validate.js'
import {
  callLLM, parseJSON,
  diffOutputsPrompt, diffArchitecturePrompt,
  diffEvalSuitesPrompt, diffTrainingConfigPrompt
} from '../lib/prompts.js'

const router = Router()

router.post('/outputs', validateBase, async (req, res, next) => {
  try {
    const { provider, model, apiKey, evalSuite, outputsA, outputsB, labelA, labelB } = req.body
    if (!evalSuite || !outputsA || !outputsB) {
      return res.status(400).json({ message: 'evalSuite, outputsA and outputsB are required.' })
    }
    const prompt = diffOutputsPrompt({ evalSuite, outputsA, outputsB, labelA: labelA || 'Model A', labelB: labelB || 'Model B' })
    const raw = await callLLM({ provider, model, apiKey, prompt })
    res.json(parseJSON(raw))
  } catch (err) { next(err) }
})

router.post('/architecture', validateBase, async (req, res, next) => {
  try {
    const { provider, model, apiKey, archA, archB, labelA, labelB } = req.body
    if (!archA || !archB) {
      return res.status(400).json({ message: 'archA and archB are required.' })
    }
    const prompt = diffArchitecturePrompt({ archA, archB, labelA: labelA || 'Architecture A', labelB: labelB || 'Architecture B' })
    const raw = await callLLM({ provider, model, apiKey, prompt })
    res.json(parseJSON(raw))
  } catch (err) { next(err) }
})

router.post('/suites', validateBase, async (req, res, next) => {
  try {
    const { provider, model, apiKey, suiteA, suiteB, labelA, labelB } = req.body
    if (!suiteA || !suiteB) {
      return res.status(400).json({ message: 'suiteA and suiteB are required.' })
    }
    const prompt = diffEvalSuitesPrompt({ suiteA, suiteB, labelA: labelA || 'Suite A', labelB: labelB || 'Suite B' })
    const raw = await callLLM({ provider, model, apiKey, prompt })
    res.json(parseJSON(raw))
  } catch (err) { next(err) }
})

router.post('/training', validateBase, async (req, res, next) => {
  try {
    const { provider, model, apiKey, configA, configB, labelA, labelB } = req.body
    if (!configA || !configB) {
      return res.status(400).json({ message: 'configA and configB are required.' })
    }
    const prompt = diffTrainingConfigPrompt({ configA, configB, labelA: labelA || 'Config A', labelB: labelB || 'Config B' })
    const raw = await callLLM({ provider, model, apiKey, prompt })
    res.json(parseJSON(raw))
  } catch (err) { next(err) }
})

export default router
