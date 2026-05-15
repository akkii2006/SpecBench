import express from 'express'
import cors from 'cors'
import decomposeRoute from './routes/decompose.js'
import generateRoute from './routes/generate.js'
import scoreRoute from './routes/score.js'
import evalscriptRoute from './routes/evalscript.js'
import diffRoute from './routes/diff.js'
import regenerateRoute from './routes/regenerate.js'

const app = express()
const PORT = process.env.PORT || 4000

app.use(cors())
app.use(express.json({ limit: '4mb' }))

app.get('/health', (req, res) => res.json({ status: 'ok' }))

app.use('/decompose', decomposeRoute)
app.use('/generate', generateRoute)
app.use('/score', scoreRoute)
app.use('/evalscript', evalscriptRoute)
app.use('/diff', diffRoute)
app.use('/regenerate', regenerateRoute)

app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ message: err.message || 'Internal server error' })
})

app.listen(PORT, () => {
  console.log(`SpecBench backend running on port ${PORT}`)
})
