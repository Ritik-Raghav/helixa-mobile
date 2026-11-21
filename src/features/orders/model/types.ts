import type { CollectionAddress, CollectionMethod } from '../../onboarding/diagnostics/model/types'

/** Same shapes as the website (helix-frontend/src/features/orders/model/types.ts). */
export type StepState = 'done' | 'current' | 'upcoming'

export interface TimelineStep {
  /** PRD §12.1 status, e.g. "kit_dispatched". */
  status: string
  label: string
  state: StepState
  /** When the step happened (ISO), if known. */
  at: string | null
}

export interface BloodTestTracking {
  order: {
    id: string
    reference: string
    status: string
    panelName: string
    laboratory: string | null
    labOrderNumber: string | null
    kitId: string | null
    orderedAt: string | null
    kitReceivedAt: string | null
    address: CollectionAddress | null
    tracking: { carrier: string; url: string } | null
  }
  collection: CollectionMethod
  /** The phlebotomy appointment, once the laboratory has booked one. */
  appointment: {
    status: string
    title: string
    startsAt: string
    timezone: string
    location: string | null
    address: string | null
    preparation: string[]
  } | null
  timeline: TimelineStep[]
  canConfirmKitReceipt: boolean
  resultAvailable: boolean
  /** The imported original report, once the laboratory has released results. */
  reportId: string | null
  actionRequired: boolean
  preparation: string[]
  medicalGuidance: string | null
  /** False when the laboratory couldn't be reached, so the screen may be slightly behind. */
  lab: { reachable: boolean }
}

export type OrderType = 'blood_test' | 'scan' | 'ring' | 'ring_sizing_kit' | 'repeat_blood_test' | 'repeat_scan' | 'medication' | 'formulation'
export type OrderFilter = 'active' | 'completed' | 'all'

export interface Shipment {
  courier: string
  trackingNumber: string | null
  trackingUrl: string | null
  dispatchedAt: string | null
  expectedAt: string | null
  deliveredAt: string | null
}

/** One order in the Orders hub (G15). */
export interface OrderSummary {
  id: string
  type: OrderType
  title: string
  reference: string
  /** Lower-cased order status (PRD §12), e.g. "kit_dispatched". */
  status: string
  provider: string | null
  orderedAt: string | null
  updatedAt: string | null
  completed: boolean
  actionRequired: boolean
  included: boolean
  size: number | null
  sizingKit: boolean
  reportId: string | null
  appointment: { id: string; title: string; startsAt: string } | null
  shipment: Shipment | null
  trackable: 'blood-test' | 'ring' | null
}

export interface OrderList {
  items: OrderSummary[]
  counts: Record<OrderFilter, number>
  lab: { reachable: boolean }
}

/** G19 */
export interface RingTracking {
  order: {
    id: string
    reference: string
    title: string
    status: string
    provider: string | null
    orderedAt: string | null
    size: number | null
    sizingKit: boolean
    address: CollectionAddress | null
    shipment: Shipment | null
  }
  timeline: TimelineStep[]
  sizes: number[]
  /** Size and address can change until the ring is dispatched. */
  canChange: boolean
  issue: { status: 'returned' | 'replacement'; note: string | null } | null
}
