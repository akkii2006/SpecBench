export function validateBase(req, res, next) {
  const { provider, model, apiKey } = req.body

  if (!provider || !['gemini', 'groq'].includes(provider)) {
    return res.status(400).json({ message: 'Invalid provider. Must be gemini or groq.' })
  }

  if (!model || typeof model !== 'string') {
    return res.status(400).json({ message: 'model is required.' })
  }

  if (!apiKey || typeof apiKey !== 'string' || !apiKey.trim()) {
    return res.status(400).json({ message: 'apiKey is required.' })
  }

  next()
}
