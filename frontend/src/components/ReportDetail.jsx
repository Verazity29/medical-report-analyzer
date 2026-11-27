import { useState } from 'react'
import {
  FlaskConical,
  Activity,
  BookOpen,
  Loader2,
  FileText,
} from 'lucide-react'
import {
  extractReport,
  analyzeReport,
  explainReport,
} from '../api'
import StatusBadge from './StatusBadge'
import ExtractionView from './ExtractionView'
import AnalysisView from './AnalysisView'
import ExplanationView from './ExplanationView'

const TABS = [
  { key: 'extract', label: 'Extraction', icon: FlaskConical },
  { key: 'analysis', label: 'Analysis', icon: Activity },
  { key: 'explanation', label: 'Explanation', icon: BookOpen },
]

export default function ReportDetail({ report, onRefresh }) {
  const [tab, setTab] = useState('extract')
  const [medicalData, setMedicalData] = useState(report?.medicalData || null)
  const [analysisData, setAnalysisData] = useState(report?.analysisData || null)
  const [explanationData, setExplanationData] = useState(
    report?.aiExplanationData || null,
  )
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')

  if (!report) {
    return (
      <section className="card detail detail--empty">
        <FileText size={30} />
        <p>Select a report to view its results.</p>
      </section>
    )
  }

  async function run(phase, action) {
    if (busy) return

    setBusy(phase)
    setError('')

    try {
      const result = await action()

      if (phase === 'extract') setMedicalData(result.data)
      if (phase === 'analysis') setAnalysisData(result.data.analysisData)
      if (phase === 'explanation') {
        setExplanationData(result.data.aiExplanationData)
      }

      onRefresh()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy('')
    }
  }

  const canAnalyze = Boolean(medicalData)
  const canExplain = Boolean(medicalData) && Boolean(analysisData)

  return (
    <section className="card detail">
      <header className="detail__head">
        <div>
          <h2>{report.fileName}</h2>
          <p className="muted">
            {report.fileType} · {report.totalPages} page(s) ·{' '}
            {report.extractionMethod}
          </p>
        </div>
        <div className="detail__badges">
          <StatusBadge status={report.processingStatus} />
          <StatusBadge status={report.analysisStatus} />
          <StatusBadge status={report.explanationStatus} />
        </div>
      </header>

      <nav className="tabs">
        {TABS.map((item) => {
          const Icon = item.icon
          return (
            <button
              type="button"
              key={item.key}
              className={`tab ${tab === item.key ? 'tab--active' : ''}`}
              onClick={() => setTab(item.key)}
            >
              <Icon size={16} />
              {item.label}
            </button>
          )
        })}
      </nav>

      {error && <p className="error detail__error">{error}</p>}

      {tab === 'extract' && (
        <div className="phase">
          <div className="phase__bar">
            <span className="muted">
              Rules + Groq extraction with validation
            </span>
            <button
              type="button"
              className="btn btn--primary"
              disabled={Boolean(busy)}
              onClick={() => run('extract', () => extractReport(report.id))}
            >
              {busy === 'extract' ? (
                <Loader2 size={16} className="spin" />
              ) : (
                <FlaskConical size={16} />
              )}
              {busy === 'extract' ? 'Extracting…' : 'Run extraction'}
            </button>
          </div>
          <ExtractionView data={medicalData} />
        </div>
      )}

      {tab === 'analysis' && (
        <div className="phase">
          <div className="phase__bar">
            <span className="muted">
              Deterministic numeric &amp; textual analysis
            </span>
            <button
              type="button"
              className="btn btn--primary"
              disabled={Boolean(busy) || !canAnalyze}
              title={!canAnalyze ? 'Run extraction first' : undefined}
              onClick={() => run('analysis', () => analyzeReport(report.id))}
            >
              {busy === 'analysis' ? (
                <Loader2 size={16} className="spin" />
              ) : (
                <Activity size={16} />
              )}
              {busy === 'analysis' ? 'Analyzing…' : 'Run analysis'}
            </button>
          </div>
          <AnalysisView data={analysisData} />
        </div>
      )}

      {tab === 'explanation' && (
        <div className="phase">
          <div className="phase__bar">
            <span className="muted">
              Groq explanation in simple language
            </span>
            <button
              type="button"
              className="btn btn--primary"
              disabled={Boolean(busy) || !canExplain}
              title={!canExplain ? 'Run extraction and analysis first' : undefined}
              onClick={() => run('explanation', () => explainReport(report.id))}
            >
              {busy === 'explanation' ? (
                <Loader2 size={16} className="spin" />
              ) : (
                <BookOpen size={16} />
              )}
              {busy === 'explanation' ? 'Explaining…' : 'Run explanation'}
            </button>
          </div>
          <ExplanationView data={explanationData} />
        </div>
      )}
    </section>
  )
}