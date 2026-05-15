import { useNavigate } from 'react-router-dom'
import styles from './Report.module.css'
import AxisCard from '../components/AxisCard'
import ArchitectureInput from '../components/ArchitectureInput'
import Button from '../components/Button'
import { useStore } from '../store/useStore'

export default function Report() {
  const navigate = useNavigate()
  const { report, evalSuite } = useStore()

  if (!report) {
    navigate('/scoring')
    return null
  }

  const { axisScores, weakest } = report
  const overall = axisScores.reduce((s, a) => s + a.avg, 0) / axisScores.length

  function handleDownload() {
    const data = JSON.stringify(report, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'specbench_report.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.top}>
          <div className={styles.step}>05 / 05</div>
          <div className={styles.overallRow}>
            <h2 className={styles.heading}>Eval Report</h2>
            <div className={styles.overallScore}>
              <span className={styles.overallNum}>{overall.toFixed(1)}</span>
              <span className={styles.overallDenom}> / 5</span>
            </div>
          </div>
          <p className={styles.sub}>
            {axisScores.length} capability axes evaluated across {report.results.length} prompts.
            Weakest axis: <span className={styles.weakestName}>{weakest}</span>
          </p>
        </div>

        <div className={styles.cards}>
          {axisScores.map(({ axis, avg, items }) => {
            const reasoning = items
              .filter(i => i.reasoning)
              .map(i => i.reasoning)
              .slice(0, 1)[0] || null

            const recommendation = items[0]?.recommendation || null

            return (
              <AxisCard
                key={axis}
                axis={axis}
                score={avg}
                reasoning={reasoning}
                recommendation={recommendation}
                isWeakest={axis === weakest}
              />
            )
          })}
        </div>

        <div className={styles.archSection}>
          <ArchitectureInput evalSuite={evalSuite} />
        </div>

        <div className={styles.actions}>
          <Button variant="secondary" onClick={() => navigate('/spec')}>
            Start Over
          </Button>
          <Button onClick={handleDownload}>
            Download Report JSON
          </Button>
        </div>

        <footer className={styles.footer}>
          <p>SpecBench by Venkat Akhil Lakkapragada</p>
          <p>Activate AI Fellows Program Application - Summer 2026</p>
          <p>
            <a href="https://github.com/akkii2006" target="_blank" rel="noreferrer">github.com/akkii2006</a>
            &nbsp;&nbsp;/&nbsp;&nbsp;
            <a href="mailto:lvakhil06@gmail.com">lvakhil06@gmail.com</a>
          </p>
        </footer>
      </div>
    </div>
  )
}
