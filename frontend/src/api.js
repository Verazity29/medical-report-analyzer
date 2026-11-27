const API_BASE =
  import.meta.env.VITE_API_URL || 'http://localhost:5001'

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, options)

  let payload

  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  if (!response.ok) {
    const message =
      (payload && payload.message) ||
      `Request failed with status ${response.status}`

    throw new Error(message)
  }

  return payload
}

export function uploadReport(file) {
  const formData = new FormData()
  formData.append('report', file)

  return request('/api/reports/upload', {
    method: 'POST',
    body: formData,
  })
}

export function listReports() {
  return request('/api/reports')
}

export function extractReport(id) {
  return request(`/api/cleaning/${id}/extract`, {
    method: 'POST',
  })
}

export function getMedicalData(id) {
  return request(`/api/cleaning/${id}/medical-data`)
}

export function analyzeReport(id) {
  return request(`/api/analysis/${id}/analyze`, {
    method: 'POST',
  })
}

export function getAnalysis(id) {
  return request(`/api/analysis/${id}/analysis`)
}

export function explainReport(id) {
  return request(`/api/explanation/${id}/explain`, {
    method: 'POST',
  })
}

export function getExplanation(id) {
  return request(`/api/explanation/${id}/explanation`)
}

export { API_BASE }