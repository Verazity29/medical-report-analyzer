const STATUS_TONE = {
  COMPLETED: 'ok',
  PENDING: 'idle',
  PROCESSING: 'busy',
  FAILED: 'fail',
}

export default function StatusBadge({ status }) {
  const tone = STATUS_TONE[status] || 'idle'

  return (
    <span className={`badge badge--${tone}`}>
      <span className="badge__dot" />
      {status || 'UNKNOWN'}
    </span>
  )
}