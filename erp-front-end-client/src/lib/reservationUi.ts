import { isRecord } from '@/api/apiEnvelope'
import type { Reservation } from '@/types/api.types'
import type { BadgeProps } from '@/components/ui/Badge'

export function isReservationCancelled(r: Reservation): boolean {
  const s = String(r.status ?? '').toUpperCase()
  return s.includes('CANCEL')
}

export function reservationBadgeVariant(status: string): NonNullable<BadgeProps['variant']> {
  const s = status.toUpperCase()
  if (s.includes('CANCEL')) {
    return 'danger'
  }
  if (s.includes('CONFIRM') || s.includes('BOOKED') || s.includes('ACTIVE') || s.includes('ACCEPT')) {
    return 'success'
  }
  if (s.includes('PENDING') || s.includes('WAIT')) {
    return 'warning'
  }
  if (s.includes('COMPLET') || s.includes('DONE') || s.includes('FINISH')) {
    return 'gray'
  }
  return 'info'
}

export type AvailabilityUi = {
  tone: 'neutral' | 'success' | 'warning' | 'error'
  message: string
}

/** Interprète la réponse de `GET /reservations/availability` (bool, objet `{ available }`, etc.). */
export function parseAvailabilityForUi(
  data: unknown,
  isError: boolean,
  errorFallback: string
): AvailabilityUi {
  if (isError) {
    return { tone: 'error', message: errorFallback }
  }
  if (data == null) {
    return { tone: 'neutral', message: '' }
  }
  if (typeof data === 'boolean') {
    return data
      ? { tone: 'success', message: 'Créneau disponible pour ces horaires et ce nombre de convives.' }
      : {
          tone: 'warning',
          message:
            'Ce créneau semble indisponible. Ajustez la date, l’heure ou le nombre de convives, ou contactez le restaurant.',
        }
  }
  if (isRecord(data)) {
    if (typeof data.available === 'boolean') {
      return parseAvailabilityForUi(data.available, false, errorFallback)
    }
    if (isRecord(data.data) && typeof data.data.available === 'boolean') {
      return parseAvailabilityForUi(data.data.available, false, errorFallback)
    }
    if (typeof data.message === 'string' && data.message.trim()) {
      return { tone: 'neutral', message: data.message.trim() }
    }
  }
  return { tone: 'neutral', message: 'Vérification de disponibilité effectuée.' }
}

/** À venir en premier (plus proche dans le futur), puis passées (plus récentes en premier). */
export function sortReservationsForDisplay(list: Reservation[]): Reservation[] {
  const now = Date.now()
  return [...list].sort((a, b) => {
    const ta = a.startAt ? new Date(a.startAt).getTime() : 0
    const tb = b.startAt ? new Date(b.startAt).getTime() : 0
    const aPast = ta < now
    const bPast = tb < now
    if (aPast !== bPast) {
      return aPast ? 1 : -1
    }
    if (!aPast && !bPast) {
      return ta - tb
    }
    return tb - ta
  })
}
