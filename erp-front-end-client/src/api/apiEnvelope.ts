export function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null
}

export class ApiBusinessError extends Error {
  readonly code: string
  readonly fieldErrors?: Record<string, string[]>

  constructor(code: string, message: string, fieldErrors?: Record<string, string[]>) {
    super(message)
    this.name = 'ApiBusinessError'
    this.code = code
    this.fieldErrors = fieldErrors
  }
}

/** Corps JSON HTTP : enveloppe succès ou erreur métier */
export function parseEnvelope<T>(body: unknown): T {
  if (!isRecord(body)) {
    return body as T
  }
  if (body.success === false) {
    const code = typeof body.error === 'string' ? body.error : 'UNKNOWN'
    const message =
      typeof body.message === 'string' && body.message.length > 0
        ? body.message
        : 'Une erreur est survenue'
    const rawErrors = body.errors
    const fieldErrors =
      rawErrors && typeof rawErrors === 'object' && !Array.isArray(rawErrors)
        ? (rawErrors as Record<string, string[]>)
        : undefined
    throw new ApiBusinessError(code, message, fieldErrors)
  }
  if (body.success === true && 'data' in body) {
    return body.data as T
  }
  return body as T
}

export function parseFailureFromAxiosData(data: unknown): ApiBusinessError | null {
  if (!isRecord(data) || data.success !== false) {
    return null
  }
  const code = typeof data.error === 'string' ? data.error : 'UNKNOWN'
  const message =
    typeof data.message === 'string' && data.message.length > 0
      ? data.message
      : 'Une erreur est survenue'
  const rawErrors = data.errors
  const fieldErrors =
    rawErrors && typeof rawErrors === 'object' && !Array.isArray(rawErrors)
      ? (rawErrors as Record<string, string[]>)
      : undefined
  return new ApiBusinessError(code, message, fieldErrors)
}
