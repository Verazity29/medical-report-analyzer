import { useCallback, useEffect, useState } from 'react'
import { Activity, HeartPulse } from 'lucide-react'
import { listReports } from './api'
import UploadCard from './components/UploadCard'
import ReportList from './components/ReportList'
import ReportDetail from './components/ReportDetail'
import './App.css'

export default function App() {
  const [reports, setReports] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    try {
      const result = await listReports()
      setReports(result.data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    listReports()
      .then((result) => {
        if (active) setReports(result.data || [])
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const selected = reports.find((report) => report.id === selectedId) || null

  function handleUploaded(uploaded) {
    setSelectedId(uploaded.reportId)
    refresh()
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand__mark">
            <HeartPulse size={22} />
          </span>
          <div>
            <h1>Medical Report Analyzer</h1>
            <p>Extract, analyze and explain lab reports</p>
          </div>
        </div>
        <div className="topbar__meta">
          <Activity size={16} />
          <span>5-phase pipeline</span>
        </div>
      </header>

      {error && <p className="error app__error">{error}</p>}

      <main className="layout">
        <aside className="sidebar">
          <UploadCard onUploaded={handleUploaded} />
          <ReportList
            reports={reports}
            selectedId={selectedId}
            onSelect={setSelectedId}
            loading={loading}
          />
        </aside>

        <ReportDetail
          key={selectedId || 'empty'}
          report={selected}
          onRefresh={refresh}
        />
      </main>
    </div>
  )
}