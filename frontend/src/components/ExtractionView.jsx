import { FlaskConical, AlertTriangle } from 'lucide-react'

function StatusPill({ status }) {
  const tone =
    status === 'Normal'
      ? 'ok'
      : status === 'High' || status === 'Low' || status === 'Abnormal'
        ? 'warn'
        : 'idle'

  return <span className={`pill pill--${tone}`}>{status || 'Unknown'}</span>
}

export default function ExtractionView({ data }) {
  if (!data) {
    return (
      <div className="empty">
        <FlaskConical size={26} />
        <p>No extracted data yet. Run the extraction step.</p>
      </div>
    )
  }

  const tests = data.tests || []
  const discrepancies = data.discrepancies || []

  return (
    <div className="view">
      <div className="view__stats">
        <div className="stat">
          <span className="stat__value">{tests.length}</span>
          <span className="stat__label">Tests</span>
        </div>
        <div className="stat">
          <span className="stat__value">
            {data.requires_manual_review ? 'Yes' : 'No'}
          </span>
          <span className="stat__label">Manual review</span>
        </div>
        <div className="stat">
          <span className="stat__value">{discrepancies.length}</span>
          <span className="stat__label">Discrepancies</span>
        </div>
      </div>

      {discrepancies.length > 0 && (
        <div className="notice notice--warn">
          <AlertTriangle size={18} />
          <div>
            {discrepancies.map((item, index) => (
              <p key={index}>
                <strong>{item.test_name}:</strong> {item.reason}
                {item.llm_value !== undefined && (
                  <span className="muted">
                    {' '}
                    (LLM {item.llm_value} vs rule {item.rule_value})
                  </span>
                )}
              </p>
            ))}
          </div>
        </div>
      )}

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Test</th>
              <th>Value</th>
              <th>Unit</th>
              <th>Reference</th>
              <th>Status</th>
              <th>Flag</th>
              <th>Page</th>
            </tr>
          </thead>
          <tbody>
            {tests.map((test, index) => (
              <tr key={index}>
                <td className="table__name">{test.test_name}</td>
                <td>{test.value ?? '—'}</td>
                <td>{test.unit || '—'}</td>
                <td>{test.reference_range || '—'}</td>
                <td>
                  <StatusPill status={test.status} />
                </td>
                <td>{test.reported_flag || '—'}</td>
                <td>{test.page ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data.extraction_notes?.length > 0 && (
        <div className="notes">
          <h3>Extraction notes</h3>
          <ul>
            {data.extraction_notes.map((note, index) => (
              <li key={index}>{note}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}