import { MenuItem } from '@/types/api.types'

export function itemIsAvailable(item: MenuItem): boolean {
  if (typeof item.isAvailable === 'boolean') {
    return item.isAvailable
  }
  if (typeof item.available === 'boolean') {
    return item.available
  }
  return true
}
