// Tous les appels au serveur sont ici (un seul endroit à modifier).
// Reuse the host that served the Vue app. This works from localhost and the
// Vue CLI Network URL, including when another device opens the site.
const BASE_URL = process.env.VUE_APP_API_URL || `${window.location.protocol}//${window.location.hostname}:3000/api`

async function request(path, options = {}) {
  const response = await fetch(BASE_URL + path, {
    headers: options.body ? { 'Content-Type': 'application/json' } : {},
    ...options
  })
  const body = await response.json().catch(() => null)
  if (!response.ok) throw new Error(body && body.error ? body.error : 'Server error ' + response.status)
  const method = (options.method || 'GET').toUpperCase()
  if (method !== 'GET' && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('zoo-data-changed'))
  }
  return body
}

export const api = {
  getAll: entity => request('/' + entity),
  getOne: (entity, id) => request('/' + entity + '/' + id),
  create: (entity, data) => request('/' + entity, { method: 'POST', body: JSON.stringify(data) }),
  update: (entity, id, data) => request('/' + entity + '/' + id, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (entity, id) => request('/' + entity + '/' + id, { method: 'DELETE' }),
  book: data => request('/bookings', { method: 'POST', body: JSON.stringify(data) })
}
