import { Router } from 'express'
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import { validateBase } from '../middleware/validate.js'
import { callLLM, evalScriptPrompt } from '../lib/prompts.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const templatePath = join(__dirname, '../lib/evalTemplate.py')
const template = readFileSync(templatePath, 'utf-8')

const router = Router()

router.post('/', validateBase, async (req, res, next) => {
  try {
    const { provider, model, apiKey, architecture, evalSuite } = req.body

    if (!architecture || !architecture.trim()) {
      return res.status(400).json({ message: 'architecture is required.' })
    }

    if (!Array.isArray(evalSuite) || evalSuite.length === 0) {
      return res.status(400).json({ message: 'evalSuite must be a non-empty array.' })
    }

    const prompt = evalScriptPrompt({ architecture, evalSuite })
    const generatedCode = await callLLM({ provider, model, apiKey, prompt })

    const cleanedCode = generatedCode
      .replace(/```python/gi, '')
      .replace(/```/g, '')
      .trim()

    const evalSuiteJson = JSON.stringify(evalSuite.map(item => ({
      id: item.id,
      axis: item.axis,
      type: item.type,
      prompt: item.prompt,
      rubricGood: item.rubricGood || '',
      rubricBad: item.rubricBad || ''
    })), null, 2)

    const script = template.replace(
      'EVAL_SUITE = []  # Filled in by SpecBench at generation time',
      `EVAL_SUITE = ${evalSuiteJson}`
    ) + '\n\n# --- Generated model inference code ---\n\n' + cleanedCode

    res.json({ script })
  } catch (err) {
    next(err)
  }
})

export default router
