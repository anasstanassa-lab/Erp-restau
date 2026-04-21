export const formatPrice = (p: number | string): string => {
  return `${Number(p).toFixed(2)} €`
}

export const toNumber = (p: number | string): number => {
  return typeof p === 'string' ? parseFloat(p) : p
}

export const formatCurrency = formatPrice
