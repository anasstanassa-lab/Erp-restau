/** Types alignés sur le contrat API client (ERP restaurant) */

export type UserRole = 'CLIENT' | 'ADMIN' | 'MANAGER' | 'EMPLOYEE' | string

export interface User {
  id: string
  name: string
  /** Alias API (certaines réponses n’exposent que `fullName`). */
  fullName?: string
  email: string
  role: UserRole
  phone?: string
}

export interface MenuItem {
  id: string
  name: string
  description: string
  price: number | string
  image?: string
  imageUrl?: string
  categoryId?: string
  category?: Category
  allergens?: string[]
  isAvailable?: boolean
  available?: boolean
}

export interface Category {
  id: string
  name: string
  slug: string
  items?: MenuItem[]
}

export interface Formula {
  id: string
  name: string
  description?: string
  price: number | string
  items?: MenuItem[]
}

/** Ligne renvoyée par `GET /menu/items/:id/recipe` (ingrédient + quantité). */
export interface RecipeIngredientLine {
  menuItemId?: string
  ingredientId?: string
  quantityNeeded?: number
  quantity?: number
  unit?: string
  ingredient?: { id?: string; name?: string; label?: string }
  [key: string]: unknown
}

export interface RecipeDetail {
  ingredients?: Array<string | RecipeIngredientLine>
  steps?: string[]
  [key: string]: unknown
}

export interface CartItem {
  id: string
  menuItemId?: string
  menuItem: MenuItem
  quantity: number
  unitPrice: number | string
  price?: number | string
}

export interface Cart {
  id: string
  items: CartItem[]
  total: number | string
}

export type OrderStatus =
  | 'PENDING'
  | 'PREPARING'
  | 'READY'
  | 'DELIVERED'
  | 'CANCELLED'
  | string

export interface Order {
  id: string
  orderNumber?: string
  items: CartItem[]
  total: number | string
  status: OrderStatus
  createdAt: string
  estimatedReadyAt?: string
  type?: string
}

export interface OrderTracking {
  status: OrderStatus
  steps?: { label: string; completed: boolean; at?: string }[]
  estimatedMinutes?: number
  [key: string]: unknown
}

export interface Reservation {
  id: string
  /** @deprecated Préférer startAt / endAt (contrat API) */
  date?: string
  time?: string
  /** @deprecated Utiliser guestCount côté API */
  guests?: number
  guestCount?: number
  tableId?: string
  status: string
  specialRequests?: string
  notes?: string
  startAt?: string
  endAt?: string
}

export interface DiningTable {
  id: string
  number?: number
  name?: string
  label?: string
  capacity?: number
  status?: string
  [key: string]: unknown
}

export type OrderType = 'DINE_IN' | 'TAKEAWAY' | 'DELIVERY'

export interface PlaceOrderPayload {
  orderType: OrderType
  tableNumber?: number
  tableId?: string
  notes?: string
}

export interface AvailabilitySlot {
  time: string
  available?: boolean
  [key: string]: unknown
}

export interface LoyaltyTransaction {
  id: string
  points: number
  type: string
  createdAt: string
}

export interface LoyaltyAccount {
  points: number
  level: string
  nextLevelAt?: number
  nextLevelThreshold?: number
  transactions?: LoyaltyTransaction[]
}

export type PaymentStatus = 'PAID' | 'PENDING' | 'FAILED' | 'REFUNDED' | 'COMPLETED' | string

export interface Payment {
  id: string
  orderId: string
  amount: number | string
  status: PaymentStatus
  method: string
  paymentMethod?: string
  createdAt: string
}

export interface Address {
  id: string
  label: string
  street: string
  city: string
  postalCode?: string
  country?: string
  isDefault: boolean
}

/** Aligné sur `UpdateClientPreferencesDto` (OpenAPI). */
export interface ClientPreferences {
  dietaryRestrictions?: string
  allergens?: string
  preferredDeliveryNotes?: string
  marketingOptIn?: boolean
  [key: string]: unknown
}

export interface ClientSummary {
  user: User
  loyaltyPoints: number
  totalOrders: number
  favoriteCount: number
}

export interface Invoice {
  id: string
  reference?: string
  amount: number | string
  createdAt: string
  status?: string
  [key: string]: unknown
}

export interface PaginatedMeta {
  page: number
  limit: number
  total: number
}

export interface PaginatedResult<T> {
  data: T
  meta?: PaginatedMeta
}

/** Aligné sur `RegisterDto` : `fullName`, `role` CLIENT côté app. */
export interface RegisterPayload {
  email: string
  fullName: string
  password: string
  phone?: string
}

export interface LoginPayload {
  email: string
  password: string
}

export interface AuthSuccessData {
  token?: string
  accessToken?: string
  user?: unknown
}
