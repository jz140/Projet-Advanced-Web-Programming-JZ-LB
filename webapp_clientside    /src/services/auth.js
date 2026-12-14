import { reactive } from 'vue'
import { api } from './api'

export const authState = reactive({ user: null, loading: true })

let initialized = false
let pendingRestore = null

export function restoreSession() {
  if (initialized) return Promise.resolve(authState.user)
  if (pendingRestore) return pendingRestore

  authState.loading = true
  pendingRestore = api.me()
    .then(result => {
      authState.user = result.user
      return authState.user
    })
    .catch(() => {
      authState.user = null
      return null
    })
    .finally(() => {
      initialized = true
      authState.loading = false
      pendingRestore = null
    })
  return pendingRestore
}

export async function register(credentials) {
  const result = await api.register(credentials)
  authState.user = result.user
  initialized = true
  return authState.user
}

export async function login(credentials) {
  const result = await api.login(credentials)
  authState.user = result.user
  initialized = true
  return authState.user
}

export async function logout() {
  try {
    await api.logout()
  } finally {
    authState.user = null
    authState.loading = false
    initialized = true
  }
}
