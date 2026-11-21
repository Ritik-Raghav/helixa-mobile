import { api } from '../../../../lib/api/client'
import type { BloodTestRequest, BloodTestSetup, CollectionAddress, RingOrder, RingSetup, TimeSlot } from '../model/types'

/** GET /api/onboarding/diagnostics/blood-test: the included test plus the guest's saved request. */
export const getBloodTestSetup = () => api<BloodTestSetup>('/onboarding/diagnostics/blood-test')

export interface SaveBloodTestRequest {
  address: CollectionAddress
  /** Only for home visits (YYYY-MM-DD). */
  preferredWindow: { from: string; to: string } | null
  preferredTimeSlot: TimeSlot | null
}

/** PUT /api/onboarding/diagnostics/blood-test: creates or updates the draft request. */
export const saveBloodTestRequest = async (body: SaveBloodTestRequest) =>
  (await api<{ request: BloodTestRequest }>('/onboarding/diagnostics/blood-test', { method: 'PUT', body })).request

/** GET /api/onboarding/diagnostics/ring: available sizes, the saved order and a suggested address. */
export const getRingSetup = () => api<RingSetup>('/onboarding/diagnostics/ring')

export interface SaveRingOrderRequest {
  /** Null when a sizing kit is requested. */
  size: number | null
  sizingKit: boolean
  address: CollectionAddress
}

/** PUT /api/onboarding/diagnostics/ring: creates or updates the draft ring order. */
export const saveRingOrder = async (body: SaveRingOrderRequest) =>
  (await api<{ order: RingOrder }>('/onboarding/diagnostics/ring', { method: 'PUT', body })).order
