const API = import.meta.env.VITE_API_URL || 'http://localhost:8080'
export function saveSession(data) { localStorage.setItem('campuscare_session', JSON.stringify(data)) }
export function getSession() { try { return JSON.parse(localStorage.getItem('campuscare_session') || 'null') } catch { return null } }
export function clearSession() { localStorage.removeItem('campuscare_session') }
export async function api(path, options = {}) {
  const session = getSession()
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  if (session?.token) headers.Authorization = `Bearer ${session.token}`
  const response = await fetch(`${API}${path}`, { ...options, headers })
  const data = response.status === 204 ? null : await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data?.message || `Request failed (${response.status})`)
  return data
}
