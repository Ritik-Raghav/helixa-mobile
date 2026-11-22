import { api } from '../../../../lib/api/client'
import type { ProgressResponse } from '../../api/types'
import type { BloodTestRequest, RingOrder } from '../../diagnostics/model/types'

export interface CheckoutPayment {
  provider: 'paypal'
  /** "sandbox" takes no real money. */
  environment: 'sandbox' | 'live'
  /** Voyage pays the package once; Non-Voyage starts a monthly membership. */
  kind: 'package' | 'membership'
  status: 'unpaid' | 'processing' | 'paid'
  product: {
    name: string
    description: string
    amountMinor: number
    currency: string
    interval: 'month' | 'year' | null
    inclusions: string[]
  }
}

export interface Checkout {
  bloodTest: BloodTestRequest | null
  ring: RingOrder | null
  /** Both orders have been placed. */
  completed: boolean
  /** Null when online payment is switched off (orders are placed without a payment). */
  payment: CheckoutPayment | null
}

export type CheckoutResult = ProgressResponse & { checkout: Checkout }

/** GET /api/onboarding/checkout: what is about to be ordered, and what is to be paid. */
export const getCheckout = () => api<Checkout>('/onboarding/checkout')

/** POST /api/onboarding/checkout: places the orders (with PayPal on, only once the payment is confirmed). */
export const completeCheckout = () => api<CheckoutResult>('/onboarding/checkout', { method: 'POST', body: {} })

const PAYPAL = '/onboarding/checkout/paypal'

/** POST …/paypal/order: a PayPal order for the Voyage package, and the PayPal page to approve it on. */
export const startPayPalOrder = () =>
  api<{ orderId: string; approveUrl: string }>(`${PAYPAL}/order`, { method: 'POST', body: { client: 'app' } })

/** GET …/paypal/order/:id: whether the guest has approved it on PayPal yet. */
export const getPayPalOrderStatus = (orderId: string) =>
  api<{ status: 'pending' | 'approved' | 'completed' | 'failed' }>(`${PAYPAL}/order/${encodeURIComponent(orderId)}`)

/** POST …/paypal/order/:id/capture: takes the approved payment, then places the orders. */
export const capturePayPalOrder = (orderId: string) =>
  api<CheckoutResult>(`${PAYPAL}/order/${encodeURIComponent(orderId)}/capture`, { method: 'POST', body: {} })

/** POST …/paypal/subscription: the membership's PayPal subscription, and the PayPal page to approve it on. */
export const startMembership = () =>
  api<{ subscriptionId: string; approveUrl: string }>(`${PAYPAL}/subscription`, { method: 'POST', body: { client: 'app' } })

/** GET …/paypal/subscription/:id: whether PayPal has the subscription active yet. */
export const getMembershipStatus = (subscriptionId: string) =>
  api<{ status: 'pending' | 'active' | 'failed' }>(`${PAYPAL}/subscription/${encodeURIComponent(subscriptionId)}`)

/** POST …/paypal/subscription/:id/confirm: checks it with PayPal, then places the orders. */
export const confirmMembership = (subscriptionId: string) =>
  api<CheckoutResult>(`${PAYPAL}/subscription/${encodeURIComponent(subscriptionId)}/confirm`, { method: 'POST', body: {} })
