import api, { unwrapResponse } from './axiosInstance'
import { Address, ClientPreferences, ClientSummary, Invoice, MenuItem } from '@/types/api.types'
import { isRecord } from './apiEnvelope'
import { normalizeUserFromApi } from '@/lib/normalizeUser'

function trimStr(v: unknown): string {
  return typeof v === 'string' ? v.trim() : ''
}

function normalizeClientSummary(raw: unknown): ClientSummary {
  const fallback: ClientSummary = {
    user: { id: 'unknown', name: 'Client', email: '', role: 'CLIENT' },
    loyaltyPoints: 0,
    totalOrders: 0,
    favoriteCount: 0,
    passwordNotice: ""
  }

  if (!isRecord(raw)) return fallback

  try {
    const topEmail = trimStr(raw.email) || trimStr(raw.userEmail) || (isRecord(raw.user) ? trimStr(raw.user.email) : '')
    const userPayload = isRecord(raw.user) ? { ...raw.user } : {
      id: raw.userId ?? raw.id ?? 'unknown',
      email: topEmail,
      fullName: raw.fullName ?? raw.name ?? 'Client',
      role: raw.role ?? 'CLIENT',
    }

    const loyalty = isRecord(raw.loyalty) ? raw.loyalty : {};
    const favorites = Array.isArray(raw.favorites) ? raw.favorites : [];

    return {
      user: normalizeUserFromApi(userPayload),
      loyaltyPoints: Number(loyalty.points ?? 0),
      totalOrders: Number(loyalty.completedOrders ?? 0),
      favoriteCount: favorites.length,
      passwordNotice: trimStr(
        raw.passwordNotice ?? 
        raw.passwordMessage ?? 
        raw.password_notice ?? 
        raw.pwdNotice ?? 
        ""
      )
    }
  } catch (e) {
    console.error("Normalization failed", e)
    return fallback
  }
}

export const profileService = {
  getSummary: async () => {
    try {
      const res = await api.get<unknown>('/clients/me/summary')
      const raw = unwrapResponse<unknown>(res)
      return normalizeClientSummary(raw)
    } catch (err) {
      console.error("Profile fetch failed", err)
      return {
        user: { id: 'unknown', name: 'Client', email: '', role: 'CLIENT' },
        loyaltyPoints: 0,
        totalOrders: 0,
        favoriteCount: 0,
        passwordNotice: ""
      }
    }
  },

  changePassword: async (data: { oldPassword: string; newPassword: string }) => {
    const res = await api.patch<unknown>('/clients/me/password', data)
    return unwrapResponse<null>(res)
  },

  resetPassword: async (email: string) => {
    const res = await api.post('/auth/reset-password', { email })
    return unwrapResponse<any>(res)
  },

  getOrders: async () => {
    try {
      const res = await api.get<unknown>('/orders/history')
      return unwrapResponse<any[]>(res)
    } catch (err: any) {
      if (err?.response?.status === 404 || err?.status === 404) {
        console.warn("Orders history 404, falling back to summary recentOrders...");
        const res = await api.get<unknown>('/clients/me/summary')
        const raw = unwrapResponse<any>(res)
        return Array.isArray(raw.recentOrders) ? raw.recentOrders : []
      }
      throw err;
    }
  },

  getPreferences: async () => {
    const res = await api.get<unknown>('/clients/me/preferences')
    return unwrapResponse<ClientPreferences>(res)
  },
  
  updatePreferences: async (data: ClientPreferences) => {
    const res = await api.patch<unknown>('/clients/me/preferences', data)
    return unwrapResponse<ClientPreferences>(res)
  },

  getAddresses: async () => {
    const res = await api.get<unknown>('/clients/me/addresses')
    return unwrapResponse<Address[]>(res)
  },

  /**
   * SUCCESS: Mapped UI fields to match CreateClientAddressDto.
   * addressLine is the exact key required by the backend.
   */
  addAddress: async (data: any) => {
    const payload = {
      label: String(data.libelle || 'Domicile'),
      addressLine: String(data.rue || ''), // Exact match for backend DTO
      city: String(data.ville || ''),
      postalCode: String(data.postalCode || '20000'), // Optional in DTO
      isDefault: Boolean(data.isDefault)
    };

    console.log("DEBUG: Payload matching Backend DTO:", payload);
    
    const res = await api.post<unknown>('/clients/me/addresses', payload)
    return unwrapResponse<Address>(res)
  },

  setDefaultAddress: async (id: string) => {
    return api.patch(`/clients/me/addresses/${id}/default`)
  },

  deleteAddress: async (id: string) => {
    return api.delete(`/clients/me/addresses/${id}`)
  },

  getFavorites: async () => {
    const res = await api.get<unknown>('/clients/me/favorites')
    return unwrapResponse<MenuItem[]>(res)
  },

  addFavorite: async (menuItemId: string) => {
    return api.post('/clients/me/favorites', { menuItemId })
  },

  removeFavorite: async (menuItemId: string) => {
    return api.delete(`/clients/me/favorites/${menuItemId}`)
  },

  getInvoices: async () => {
    const res = await api.get<unknown>('/clients/me/invoices')
    return unwrapResponse<Invoice[]>(res)
  },
}