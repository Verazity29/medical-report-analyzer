import { Activity } from 'lucide-react'

function statusTone(status) {
  if (status === 'Normal') return 'ok'
  if (status === 'High' || status === 'Low' || status === 'Abnormal') return 'warn'
  return 'idle'
}

export default function AnalysisView({ data }) {
  if (!data) {
    return (
      <div className="empty">
        <Activity size={26} />
        <p>No analysis yet. Run the analysis step.</p>
      </div>
    )
  }

  const parameters = data.parameters || []
  const summary = data.summary || {}
  const findings = summary.abnormal_findings || []

  return (
    <div className="view">
      <div className="view__stats">
        <div className="stat">
          <span className="stat__value">{summary.total_parameters ?? parameters.length}</span>
          <span className="stat__label">Parameters</span>
        </div>
        <div className="stat">
          <span className="stat__value stat__value--warn">
            {summary.abnormal_count ?? 0}
          </span>
          <span className="stat__label">Abnormal</span>
        </div>
        <div className="stat">
          <span className="stat__value">{summary.high_count ?? 0}</span>
          <span className="stat__label">High</span>
        </div>
        <div className="stat">
          <span className="stat__value">{summary.low_count ?? 0}</span>
          <span className="stat__label">Low</span>
        </div>
      </div>

      {summary.summary?.description && (
        <div className="notice notice--info">
          <p>{summary.summary.description}</p>
        </div>
      )}

      {findings.length > 0 && (
        <div className="findings">
          <h3>Abnormal findings</h3>
          {findings.map((finding, index) => (
            <div className="finding" key={index}>
              <span className={`pill pill--warn`}>{finding.status}</span>
              <strong>{finding.test_name}</strong>
              <span className="muted">
                {finding.value} {finding.unit || ''} (ref {finding.reference_range || '—'})
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Test</th>
              <th>Value</th>
              <th>Reference</th>
              <th>Calculated</th>
              <th>Reported</th>
              <th>Review</th>
            </tr>
          </thead>
          <tbody>
            {parameters.map((parameter, index) => (
              <tr key={index}>
                <td className="table__name">{parameter.test_name}</td>
                <td>
                  {parameter.value ?? '—'} {parameter.unit || ''}
                </td>
                <td>{parameter.reference_range || '—'}</td>
                <td>
                  <span className={`pill pill--${statusTone(parameter.calculated_status)}`}>
                    {parameter.calculated_status}
                  </span>
                </td>
                <td>{parameter.reported_status || '—'}</td>
                <td>{parameter.needs_review ? 'Yes' : 'No'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {parameters.some((parameter) => parameter.discrepancies?.length > 0) && (
        <div className="notes">
          <h3>Discrepancies</h3>
          <ul>
            {parameters.flatMap((parameter) =>
              (parameter.discrepancies || []).map((message, index) => (
                <li key={`${parameter.test_name}-${index}`}>
                  <strong>{parameter.test_name}:</strong> {message}
                </li>
              )),
            )}
          </ul>
        </div>
      )}
    </div>
  )
}