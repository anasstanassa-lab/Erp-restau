import api, { unwrapResponse } from './axiosInstance'
import { normalizeUserFromApi } from '@/lib/normalizeUser'
import { AuthSuccessData, LoginPayload, RegisterPayload, User } from '@/types/api.types'
import { isRecord } from './apiEnvelope'

function normalizeTokenUser(data: AuthSuccessData): { token: string; user: User } {
  const token =
    (typeof data.token === 'string' && data.token) ||
    (typeof data.accessToken === 'string' && data.accessToken) ||
    ''
  const userRaw: unknown = data.user
  if (!token || userRaw === undefined || userRaw === null) {
    throw new Error('Réponse auth invalide')
  }
  const user = normalizeUserFromApi(userRaw)
  if (!user.email) {
    throw new Error('Réponse auth invalide (email manquant)')
  }
  return { token, user }
}

function parseAuthEnvelope(raw: unknown): AuthSuccessData {
  if (!isRecord(raw)) {
    throw new Error('Réponse auth invalide')
  }
  return {
    token: typeof raw.token === 'string' ? raw.token : '',
    accessToken: typeof raw.accessToken === 'string' ? raw.accessToken : undefined,
    user: raw.user,
  } as AuthSuccessData
}

export const authService = {
  login: async (credentials: LoginPayload) => {
    const res = await api.post<unknown>('/auth/login', credentials)
    const raw = unwrapResponse<unknown>(res)
    return normalizeTokenUser(parseAuthEnvelope(raw))
  },
  register: async (payload: RegisterPayload) => {
    const body: Record<string, unknown> = {
      email: payload.email.trim(),
      fullName: payload.fullName.trim(),
      password: payload.password,
      role: 'CLIENT',
    }
    if (payload.phone?.trim()) {
      body.phone = payload.phone.trim()
    }
    const res = await api.post<unknown>('/auth/register', body)
    const raw = unwrapResponse<unknown>(res)
    return normalizeTokenUser(parseAuthEnvelope(raw))
  },
  logout: async () => {
    await api.post('/auth/logout')
  },
}
