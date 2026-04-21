const defaultOptions: Intl.DateTimeFormatOptions = {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
}

function toDate(dateInput: string | Date): Date | null {
  if (dateInput instanceof Date) {
    return Number.isNaN(dateInput.getTime()) ? null : dateInput
  }
  const d = new Date(dateInput)
  return Number.isNaN(d.getTime()) ? null : d
}

export const formatDate = (
  dateInput: string | Date,
  options?: Intl.DateTimeFormatOptions
): string => {
  const date = toDate(dateInput)
  if (!date) {
    return '—'
  }
  return new Intl.DateTimeFormat('fr-FR', options ?? defaultOptions).format(date)
}

/** Affichage court date+heure ; retourne fallback si chaîne non parsable. */
export const formatDateTimeSafe = (isoOrText: string | undefined, fallback = '—'): string => {
  if (!isoOrText) {
    return fallback
  }
  const d = toDate(isoOrText)
  if (!d) {
    return fallback
  }
  return new Intl.DateTimeFormat('fr-FR', defaultOptions).format(d)
}
