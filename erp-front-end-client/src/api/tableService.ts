import api, { unwrapResponse } from './axiosInstance'
import { DiningTable } from '@/types/api.types'
import { isRecord } from './apiEnvelope'

function normalizeTable(row: unknown): DiningTable | null {
  if (!isRecord(row)) {
    return null
  }
  const id = row.id != null ? String(row.id) : ''
  if (!id) {
    return null
  }
  return { ...row, id } as DiningTable
}

function listTables(raw: unknown): DiningTable[] {
  const rows = Array.isArray(raw) ? raw : isRecord(raw) && Array.isArray(raw.data) ? raw.data : []
  const out: DiningTable[] = []
  for (const row of rows) {
    const t = normalizeTable(row)
    if (t) {
      out.push(t)
    }
  }
  return out
}

export const tableService = {
  getTables: async () => {
    const res = await api.get<unknown>('/tables')
    const raw = unwrapResponse<unknown>(res)
    return listTables(raw)
  },
}
