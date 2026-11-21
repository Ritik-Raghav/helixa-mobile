import { api } from '../../../../lib/api/client'
import type { ProgressResponse } from '../../api/types'
import type { BloodTestRequest, RingOrder } from '../../diagnostics/model/types'

export interface Checkout {
  bloodTest: BloodTestRequest | null
  ring: RingOrder | null
  /** Both orders have been placed. */
  completed: boolean
}

/** GET /api/onboarding/checkout: what is about to be ordered. */
export const getCheckout = () => api<Checkout>('/onboarding/checkout')

/**
 * POST /api/onboarding/checkout: places the blood test with the laboratory (Hurdle) and the ring
 * order with the HELIXA team, then completes onboarding. No payment is taken yet.
 */
export const completeCheckout = () => api<ProgressResponse & { checkout: Checkout }>('/onboarding/checkout', { method: 'POST', body: {} })
