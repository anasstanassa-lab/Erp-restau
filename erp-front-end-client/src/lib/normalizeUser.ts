import { isRecord } from '@/api/apiEnvelope'
import { User, UserRole } from '@/types/api.types'

/** Unifie `name` / `fullName` renvoyés par l’API (OpenAPI login : `fullName`). */
export function normalizeUserFromApi(raw: unknown): User {
  if (!isRecord(raw)) {
    return { id: '', name: 'Client', email: '', role: 'CLIENT' }
  }
  const name =
    (typeof raw.name === 'string' && raw.name.trim()) ||
    (typeof raw.fullName === 'string' && raw.fullName.trim()) ||
    'Client'
  return {
    id: String(raw.id ?? raw.userId ?? ''),
    name,
    email: String(raw.email ?? ''),
    role: (typeof raw.role === 'string' ? raw.role : 'CLIENT') as UserRole,
    phone: typeof raw.phone === 'string' ? raw.phone : undefined,
  }
}
