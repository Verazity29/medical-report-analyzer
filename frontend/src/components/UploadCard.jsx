import { useRef, useState } from 'react'
import { UploadCloud, FileText, X } from 'lucide-react'
import { uploadReport } from '../api'

export default function UploadCard({ onUploaded }) {
  const inputRef = useRef(null)
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [dragging, draggingSet] = useState(false)

  function pickFile(selected) {
    if (!selected) return

    setError('')

    const allowed = ['application/pdf', 'image/jpeg', 'image/png']

    if (!allowed.includes(selected.type)) {
      setError('Only PDF, JPG and PNG files are allowed')
      return
    }

    if (selected.size > 10 * 1024 * 1024) {
      setError('File exceeds the 10 MB limit')
      return
    }

    setFile(selected)
  }

  function handleDrop(event) {
    event.preventDefault()
    draggingSet(false)
    pickFile(event.dataTransfer.files?.[0])
  }

  async function handleUpload() {
    if (!file || busy) return

    setBusy(true)
    setError('')

    try {
      const result = await uploadReport(file)

      setFile(null)

      if (inputRef.current) {
        inputRef.current.value = ''
      }

      onUploaded(result.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="card upload">
      <header className="card__head">
        <h2>Upload report</h2>
        <p>PDF, JPG or PNG up to 10 MB</p>
      </header>

      <div
        className={`dropzone ${dragging ? 'dropzone--active' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault()
          draggingSet(true)
        }}
        onDragLeave={() => draggingSet(false)}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,image/jpeg,image/png"
          hidden
          onChange={(event) => pickFile(event.target.files?.[0])}
        />

        {file ? (
          <div className="file">
            <FileText size={28} />
            <div className="file__meta">
              <strong>{file.name}</strong>
              <span>{(file.size / 1024).toFixed(0)} KB</span>
            </div>
            <button
              type="button"
              className="icon-btn"
              onClick={(event) => {
                event.stopPropagation()
                setFile(null)
              }}
              aria-label="Remove file"
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <div className="dropzone__empty">
            <UploadCloud size={30} />
            <span>Click to select or drag a file here</span>
          </div>
        )}
      </div>

      {error && <p className="error">{error}</p>}

      <button
        type="button"
        className="btn btn--primary"
        disabled={!file || busy}
        onClick={handleUpload}
      >
        {busy ? 'Uploading…' : 'Upload & extract'}
      </button>
    </section>
  )
}