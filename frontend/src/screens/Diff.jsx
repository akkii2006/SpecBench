import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styles from './Diff.module.css'
import DiffCard from '../components/DiffCard'
import Button from '../components/Button'
import { useStore } from '../store/useStore'
import { diffOutputs, diffArchitecture, diffSuites, diffTraining } from '../lib/api'

const DIFF_TYPES = [
  {
    type: 'outputs',
    title: 'Model Outputs',
    description: 'Compare two sets of model outputs against the same eval suite. Get per-axis score diff and a verdict.',
    icon: '⟷'
  },
  {
    type: 'architecture',
    title: 'Model Architecture',
    description: 'Paste two architecture configs or code snippets. Get a structural comparison, param diff, and tradeoff analysis.',
    icon: '◈'
  },
  {
    type: 'suites',
    title: 'Eval Suites',
    description: 'Compare two eval JSON files. See overlap %, coverage gaps, and which suite is more comprehensive.',
    icon: '≡'
  },
  {
    type: 'training',
    title: 'Training Config',
    description: 'Compare two training configs — hyperparams, optimizer, schedule. Get risk flags and a recommendation.',
    icon: '⚙'
  }
]

function TwoPanel({ labelADefault, labelBDefault, placeholderA, placeholderB, onCompare, loading, isJSON }) {
  const [labelA, setLabelA] = useState(labelADefault)
  const [labelB, setLabelB] = useState(labelBDefault)
  const [contentA, setContentA] = useState('')
  const [contentB, setContentB] = useState('')
  const [error, setError] = useState(null)

  function handleFileA(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => setContentA(ev.target.result)
    reader.readAsText(file)
  }

  function handleFileB(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => setContentB(ev.target.result)
    reader.readAsText(file)
  }

  function handleCompare() {
    if (!contentA.trim() || !contentB.trim()) {
      setError('Both sides are required.')
      return
    }
    if (isJSON) {
      try { JSON.parse(contentA) } catch { setError('Left side is not valid JSON.'); return }
      try { JSON.parse(contentB) } catch { setError('Right side is not valid JSON.'); return }
    }
    setError(null)
    onCompare({ contentA, contentB, labelA, labelB })
  }

  return (
    <div className={styles.twoPanel}>
      <div className={styles.panelRow}>
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <input
              className={styles.labelInput}
              value={labelA}
              onChange={e => setLabelA(e.target.value)}
              placeholder="Label A"
            />
            {isJSON && (
              <label className={styles.uploadBtn}>
                Upload JSON
                <input type="file" accept=".json" onChange={handleFileA} style={{ display: 'none' }} />
              </label>
            )}
          </div>
          <textarea
            className={styles.panelTextarea}
            value={contentA}
            onChange={e => setContentA(e.target.value)}
            placeholder={placeholderA}
            rows={14}
          />
        </div>

        <div className={styles.divider} />

        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <input
              className={styles.labelInput}
              value={labelB}
              onChange={e => setLabelB(e.target.value)}
              placeholder="Label B"
            />
            {isJSON && (
              <label className={styles.uploadBtn}>
                Upload JSON
                <input type="file" accept=".json" onChange={handleFileB} style={{ display: 'none' }} />
              </label>
            )}
          </div>
          <textarea
            className={styles.panelTextarea}
            value={contentB}
            onChange={e => setContentB(e.target.value)}
            placeholder={placeholderB}
            rows={14}
          />
        </div>
      </div>
      {error && <p className={styles.error}>{error}</p>}
      <Button onClick={handleCompare} disabled={loading} fullWidth>
        {loading ? 'Comparing...' : 'Compare'}
      </Button>
    </div>
  )
}

function OutputsPanel({ onCompare, loading }) {
  const [labelA, setLabelA] = useState('Model A')
  const [labelB, setLabelB] = useState('Model B')
  const [suiteContent, setSuiteContent] = useState('')
  const [outputsA, setOutputsA] = useState('')
  const [outputsB, setOutputsB] = useState('')
  const [error, setError] = useState(null)

  function loadFile(setter) {
    return (e) => {
      const file = e.target.files[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = ev => setter(ev.target.result)
      reader.readAsText(file)
    }
  }

  function handleCompare() {
    try {
      const suite = JSON.parse(suiteContent)
      const oA = JSON.parse(outputsA)
      const oB = JSON.parse(outputsB)
      setError(null)
      onCompare({ evalSuite: suite, outputsA: oA, outputsB: oB, labelA, labelB })
    } catch {
      setError('All three fields must be valid JSON.')
    }
  }

  return (
    <div className={styles.outputsPanel}>
      <div className={styles.outputsTop}>
        <div className={styles.field}>
          <label className={styles.fieldLabel}>Eval Suite JSON</label>
          <div className={styles.fileRow}>
            <textarea className={styles.smallTextarea} value={suiteContent} onChange={e => setSuiteContent(e.target.value)} placeholder='[{"id": "...", "axis": "...", ...}]' rows={3} />
            <label className={styles.uploadBtn}>Upload<input type="file" accept=".json" onChange={loadFile(setSuiteContent)} style={{ display: 'none' }} /></label>
          </div>
        </div>
      </div>

      <div className={styles.panelRow}>
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <input className={styles.labelInput} value={labelA} onChange={e => setLabelA(e.target.value)} placeholder="Model A" />
            <label className={styles.uploadBtn}>Upload JSON<input type="file" accept=".json" onChange={loadFile(setOutputsA)} style={{ display: 'none' }} /></label>
          </div>
          <textarea className={styles.panelTextarea} value={outputsA} onChange={e => setOutputsA(e.target.value)} placeholder='{"prompt_id": "model output", ...}' rows={10} />
        </div>
        <div className={styles.divider} />
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <input className={styles.labelInput} value={labelB} onChange={e => setLabelB(e.target.value)} placeholder="Model B" />
            <label className={styles.uploadBtn}>Upload JSON<input type="file" accept=".json" onChange={loadFile(setOutputsB)} style={{ display: 'none' }} /></label>
          </div>
          <textarea className={styles.panelTextarea} value={outputsB} onChange={e => setOutputsB(e.target.value)} placeholder='{"prompt_id": "model output", ...}' rows={10} />
        </div>
      </div>
      {error && <p className={styles.error}>{error}</p>}
      <Button onClick={handleCompare} disabled={loading} fullWidth>{loading ? 'Comparing...' : 'Compare'}</Button>
    </div>
  )
}

function DiffResultView({ result, type, onBack }) {
  if (!result) return null

  return (
    <div className={styles.result}>
      <div className={styles.resultHeader}>
        <button className={styles.backBtn} onClick={onBack}>← Back</button>
        {result.winner && result.winner !== 'depends' && (
          <div className={styles.verdict}>
            <span className={styles.verdictLabel}>Verdict</span>
            <span className={styles.verdictValue}>{result.winner === 'tie' ? 'Tie' : `${result.winner} wins`}</span>
          </div>
        )}
      </div>

      <div className={styles.summary}>{result.summary}</div>
      {result.winnerReason && <p className={styles.winnerReason}>{result.winnerReason}</p>}

      {result.axes && (
        <div className={styles.section}>
          <span className={styles.sectionTitle}>Per-Axis Scores</span>
          <div className={styles.axisTable}>
            {result.axes.map(a => (
              <div key={a.axis} className={styles.axisRow}>
                <span className={styles.axisName}>{a.axis}</span>
                <div className={styles.scores}>
                  <span className={styles.scoreA}>{a.scoreA.toFixed(1)}</span>
                  <span className={styles.scoreSep}>vs</span>
                  <span className={styles.scoreB}>{a.scoreB.toFixed(1)}</span>
                  <span className={[styles.delta, a.delta > 0 ? styles.pos : a.delta < 0 ? styles.neg : ''].join(' ')}>
                    {a.delta > 0 ? `+${a.delta.toFixed(1)}` : a.delta.toFixed(1)}
                  </span>
                </div>
                <span className={styles.axisInsight}>{a.insight}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {result.differences && (
        <div className={styles.section}>
          <span className={styles.sectionTitle}>Key Differences</span>
          <div className={styles.diffTable}>
            {result.differences.map((d, i) => (
              <div key={i} className={styles.diffRow}>
                <span className={styles.diffParam}>{d.aspect || d.param}</span>
                <span className={styles.diffA}>{d.valueA}</span>
                <span className={styles.diffVs}>vs</span>
                <span className={styles.diffB}>{d.valueB}</span>
                {d.risk && (
                  <span className={[styles.risk, styles[d.risk]].join(' ')}>{d.risk}</span>
                )}
                <span className={styles.diffImpact}>{d.impact}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {result.coverageGaps && (
        <div className={styles.section}>
          <span className={styles.sectionTitle}>Coverage Gaps</span>
          {result.coverageGaps.map((g, i) => <p key={i} className={styles.gap}>{g}</p>)}
          <div className={styles.strengthRow}>
            <div>
              <span className={styles.strengthLabel}>Suite A strengths</span>
              {result.suiteAStrengths?.map((s, i) => <p key={i} className={styles.strength}>{s}</p>)}
            </div>
            <div>
              <span className={styles.strengthLabel}>Suite B strengths</span>
              {result.suiteBStrengths?.map((s, i) => <p key={i} className={styles.strength}>{s}</p>)}
            </div>
          </div>
          {result.overlapPct !== undefined && (
            <p className={styles.overlap}>Estimated overlap: {result.overlapPct}%</p>
          )}
        </div>
      )}

      {result.riskFlags && result.riskFlags.length > 0 && (
        <div className={styles.section}>
          <span className={styles.sectionTitle}>Risk Flags</span>
          {result.riskFlags.map((f, i) => <p key={i} className={styles.riskFlag}>{f}</p>)}
        </div>
      )}

      {result.onDeviceSuitability && (
        <div className={styles.section}>
          <span className={styles.sectionTitle}>On-Device Suitability</span>
          <p className={styles.summary}>{result.onDeviceSuitability.reasoning}</p>
        </div>
      )}

      {result.recommendation && (
        <div className={styles.rec}>
          <span className={styles.recLabel}>Recommendation</span>
          <p className={styles.recText}>{result.recommendation}</p>
        </div>
      )}
    </div>
  )
}

export default function Diff() {
  const { provider, model, apiKey } = useStore()
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  async function handleCompare(type, payload) {
    setLoading(true)
    setError(null)
    try {
      let res
      if (type === 'outputs') {
        res = await diffOutputs({ provider, model, apiKey, ...payload })
      } else if (type === 'architecture') {
        res = await diffArchitecture({ provider, model, apiKey, archA: payload.contentA, archB: payload.contentB, labelA: payload.labelA, labelB: payload.labelB })
      } else if (type === 'suites') {
        res = await diffSuites({ provider, model, apiKey, suiteA: JSON.parse(payload.contentA), suiteB: JSON.parse(payload.contentB), labelA: payload.labelA, labelB: payload.labelB })
      } else if (type === 'training') {
        res = await diffTraining({ provider, model, apiKey, configA: payload.contentA, configB: payload.contentB, labelA: payload.labelA, labelB: payload.labelB })
      }
      setResult(res)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  if (result) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <DiffResultView result={result} type={selected} onBack={() => { setResult(null) }} />
        </div>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.top}>
          <h2 className={styles.heading}>Diff</h2>
          <p className={styles.sub}>Compare models, architectures, eval suites, and training configs. Get an AI verdict.</p>
        </div>

        {!selected ? (
          <div className={styles.cards}>
            {DIFF_TYPES.map(d => (
              <DiffCard
                key={d.type}
                {...d}
                onClick={() => { setSelected(d.type); setResult(null); setError(null) }}
              />
            ))}
          </div>
        ) : (
          <div className={styles.flow}>
            <button className={styles.backBtn} onClick={() => { setSelected(null); setResult(null); setError(null) }}>
              ← Back to Diff types
            </button>
            <h3 className={styles.flowTitle}>{DIFF_TYPES.find(d => d.type === selected)?.title}</h3>

            {selected === 'outputs' && (
              <OutputsPanel loading={loading} onCompare={p => handleCompare('outputs', p)} />
            )}
            {selected === 'architecture' && (
              <TwoPanel
                labelADefault="Architecture A" labelBDefault="Architecture B"
                placeholderA="class TransformerA(nn.Module): ..."
                placeholderB="class TransformerB(nn.Module): ..."
                loading={loading}
                onCompare={p => handleCompare('architecture', p)}
              />
            )}
            {selected === 'suites' && (
              <TwoPanel
                labelADefault="Suite A" labelBDefault="Suite B"
                placeholderA='[{"id": "...", "axis": "...", "prompt": "..."}]'
                placeholderB='[{"id": "...", "axis": "...", "prompt": "..."}]'
                loading={loading}
                isJSON
                onCompare={p => handleCompare('suites', p)}
              />
            )}
            {selected === 'training' && (
              <TwoPanel
                labelADefault="Config A" labelBDefault="Config B"
                placeholderA="lr=1e-4, batch_size=32, optimizer=AdamW, epochs=10 ..."
                placeholderB="lr=3e-4, batch_size=64, optimizer=SGD, epochs=20 ..."
                loading={loading}
                onCompare={p => handleCompare('training', p)}
              />
            )}
            {error && <p className={styles.error}>{error}</p>}
          </div>
        )}
      </div>
    </div>
  )
}
