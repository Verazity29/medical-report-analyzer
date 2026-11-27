import { FileText, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import StatusBadge from './StatusBadge'

function phaseTone(status) {
  return status || 'PENDING'
}

export default function ReportList({
  reports,
  selectedId,
  onSelect,
  loading,
}) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()

    if (!term) return reports

    return reports.filter((report) =>
      report.fileName.toLowerCase().includes(term),
    )
  }, [reports, query])

  return (
    <section className="card list">
      <header className="card__head">
        <h2>Reports</h2>
        <p>{reports.length} stored</p>
      </header>

      <div className="search">
        <Search size={16} />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by file name"
        />
      </div>

      <div className="list__body">
        {loading && <p className="muted">Loading reports…</p>}

        {!loading && filtered.length === 0 && (
          <p className="muted">No reports yet. Upload one to begin.</p>
        )}

        {filtered.map((report) => (
          <button
            type="button"
            key={report.id}
            className={`report ${report.id === selectedId ? 'report--active' : ''}`}
            onClick={() => onSelect(report.id)}
          >
            <span className="report__icon">
              <FileText size={18} />
            </span>

            <span className="report__main">
              <span className="report__name">{report.fileName}</span>
              <span className="report__sub">
                {report.totalPages} page(s) · {report.extractionMethod}
              </span>
              <span className="report__phases">
                <StatusBadge status={phaseTone(report.processingStatus)} />
                <StatusBadge status={phaseTone(report.analysisStatus)} />
                <StatusBadge status={phaseTone(report.explanationStatus)} />
              </span>
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}