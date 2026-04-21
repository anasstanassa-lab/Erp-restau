import api, { unwrapResponse } from './axiosInstance'
import { Reservation } from '@/types/api.types'
import { isRecord } from './apiEnvelope'

function normalizeReservation(row: unknown): Reservation | null {
  if (!isRecord(row)) {
    return null
  }
  const id = row.id != null ? String(row.id) : ''
  if (!id) {
    return null
  }
  const tableId = row.tableId != null ? String(row.tableId) : undefined
  const status = typeof row.status === 'string' ? row.status : 'UNKNOWN'
  return {
    ...(row as object),
    id,
    tableId,
    status,
  } as Reservation
}

function arrayFromPaginated(raw: unknown): unknown[] {
  if (Array.isArray(raw)) {
    return raw
  }
  if (!isRecord(raw)) {
    return []
  }
  const keys = ['data', 'items', 'records', 'results', 'reservations', 'rows', 'content'] as const
  for (const k of keys) {
    const v = raw[k]
    if (Array.isArray(v)) {
      return v
    }
  }
  return []
}

function listReservations(raw: unknown): Reservation[] {
  const rows = arrayFromPaginated(raw)
  const out: Reservation[] = []
  for (const row of rows) {
    const r = normalizeReservation(row)
    if (r) {
      out.push(r)
    }
  }
  return out
}

export const reservationService = {
  getMyReservations: async (params?: { page?: number; limit?: number }) => {
    const res = await api.get<unknown>('/reservations/me', { params })
    const raw = unwrapResponse<unknown>(res)
    return listReservations(raw)
  },
  getAvailability: async (params: { startAt: string; endAt: string; guestCount: number }) => {
    const res = await api.get<unknown>('/reservations/availability', {
      params: {
        startAt: params.startAt,
        endAt: params.endAt,
        guestCount: Number(params.guestCount),
      },
    })
    return unwrapResponse<unknown>(res)
  },
  create: async (data: {
    tableId: string
    guestCount: number
    startAt: string
    endAt: string
    notes?: string
  }) => {
    const res = await api.post<unknown>('/reservations', {
      ...data,
      guestCount: Math.floor(Number(data.guestCount)),
    })
    const raw = unwrapResponse<unknown>(res)
    return normalizeReservation(raw) ?? (raw as Reservation)
  },
  modify: async (
    reservationId: string,
    data: Partial<{
      tableId: string
      guestCount: number
      startAt: string
      endAt: string
      notes: string
    }>
  ) => {
    const body: Record<string, unknown> = { ...data }
    if (body.guestCount != null) {
      body.guestCount = Math.floor(Number(body.guestCount))
    }
    const res = await api.patch<unknown>(`/reservations/${reservationId}`, body)
    const raw = unwrapResponse<unknown>(res)
    return normalizeReservation(raw) ?? (raw as Reservation)
  },
  cancel: async (reservationId: string) => {
    const res = await api.patch<unknown>(`/reservations/${reservationId}/cancel`, {})
    const raw = unwrapResponse<unknown>(res)
    const r = normalizeReservation(raw)
    return (r ?? raw) as Reservation | { ok?: boolean }
  },
}
