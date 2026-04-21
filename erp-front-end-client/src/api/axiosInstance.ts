import axios, { AxiosResponse } from 'axios'
import {
  parseEnvelope,
  parseFailureFromAxiosData,
  ApiBusinessError,
} from './apiEnvelope'

const AUTH_STORAGE_KEY = 'auth-storage'

export function getPersistedAuthToken(): string | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) {
      return null
    }
    const parsed = JSON.parse(raw) as { state?: { token?: string | null } }
    const token = parsed.state?.token
    return typeof token === 'string' && token.length > 0 ? token : null
  } catch {
    return null
  }
}

export function clearAuthStorage(): void {
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY)
  } catch {
    /* ignore */
  }
}

function isPublicAuthUrl(url: string): boolean {
  return (
    url.includes('/auth/login') ||
    url.includes('/auth/register') ||
    url.includes('/auth/logout')
  )
}

function handleBusinessErrorInInterceptor(err: ApiBusinessError, requestUrl: string): void {
  if (isPublicAuthUrl(requestUrl)) {
    return
  }
  if (err.code === 'UNAUTHORIZED') {
    clearAuthStorage()
    window.location.href = '/auth?mode=login'
    return
  }
  if (err.code === 'FORBIDDEN' || err.code === 'FORBIDDEN_ROLE') {
    window.location.href = '/403'
  }
}

// --- UPDATED SECTION START ---
const api = axios.create({
  // This will now use your .env value (http://localhost:3000) 
  // and append /api to it.
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
})
// --- UPDATED SECTION END ---

api.interceptors.request.use((config) => {
  const token = getPersistedAuthToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response: AxiosResponse) => {
    const body = response.data
    if (
      body &&
      typeof body === 'object' &&
      'success' in body &&
      (body as { success: boolean }).success === false
    ) {
      const biz = parseFailureFromAxiosData(body)
      if (biz) {
        const url = String(response.config.url ?? '')
        handleBusinessErrorInInterceptor(biz, url)
        return Promise.reject(biz)
      }
    }
    return response
  },
  (error) => {
    const url = String(error.config?.url ?? '')
    const data = error.response?.data
    const biz = parseFailureFromAxiosData(data)
    if (biz) {
      handleBusinessErrorInInterceptor(biz, url)
      return Promise.reject(biz)
    }
    if (error.response?.status === 401 && !isPublicAuthUrl(url)) {
      clearAuthStorage()
      window.location.href = '/auth?mode=login'
    }
    return Promise.reject(error)
  }
)

export function unwrapResponse<T>(response: AxiosResponse<unknown>): T {
  return parseEnvelope<T>(response.data)
}

export default api