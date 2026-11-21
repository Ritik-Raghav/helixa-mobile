import { api } from '../../../lib/api/client'
import type { BloodTestTracking } from '../model/types'

/** GET /api/orders/blood-test/:orderId: the order, checked against the laboratory first. */
export const getBloodTestTracking = (orderId: string) => api<BloodTestTracking>(`/orders/blood-test/${encodeURIComponent(orderId)}`)

/** POST /api/orders/blood-test/:orderId/kit-received: the guest confirms the kit arrived. */
export const confirmKitReceived = (orderId: string) =>
  api<BloodTestTracking>(`/orders/blood-test/${encodeURIComponent(orderId)}/kit-received`, { method: 'POST', body: {} })
