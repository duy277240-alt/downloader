const BASE = import.meta.env.VITE_API_BASE || '/api'

async function handle(res) {
  if (!res.ok) {
    let detail = 'Request failed'
    try {
      const body = await res.json()
      detail = body.detail || detail
    } catch (_) {}
    throw new Error(detail)
  }
  return res.json()
}

export async function getMeta() {
  return handle(await fetch(`${BASE}/meta`))
}

export async function fetchInfo(url, cookieId) {
  return handle(
    await fetch(`${BASE}/info`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, cookie_id: cookieId || null }),
    })
  )
}

export async function uploadCookie(file) {
  const form = new FormData()
  form.append('file', file)
  return handle(await fetch(`${BASE}/cookies`, { method: 'POST', body: form }))
}

export async function startDownload(payload) {
  return handle(
    await fetch(`${BASE}/download`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  )
}

export async function getJobStatus(jobId) {
  return handle(await fetch(`${BASE}/jobs/${jobId}`))
}

export function jobFileUrl(jobId) {
  return `${BASE}/jobs/${jobId}/file`
}
