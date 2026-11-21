import { api } from '../../../lib/api/client'
import type { CollectionAddress } from '../../onboarding/diagnostics/model/types'
import type { OrderList, RingTracking } from '../model/types'

const ring = (orderId: string) => `/orders/ring/${encodeURIComponent(orderId)}`

/** GET /api/orders: every order sent to a provider (checks the laboratory for blood test updates first). */
export const getOrders = () => api<OrderList>('/orders')

/** GET /api/orders/ring/:orderId (G19) */
export const getRingTracking = (orderId: string) => api<RingTracking>(ring(orderId))

/** PATCH …/size: only until the ring is dispatched (409 RING_ALREADY_DISPATCHED after). */
export const changeRingSize = (orderId: string, size: number) => api<RingTracking>(`${ring(orderId)}/size`, { method: 'PATCH', body: { size } })

/** PATCH …/address: only until the ring is dispatched. */
export const changeRingAddress = (orderId: string, address: CollectionAddress) =>
  api<RingTracking>(`${ring(orderId)}/address`, { method: 'PATCH', body: { address } })
