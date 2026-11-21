/** Same shapes as the website (helix-frontend/.../diagnostics/model/types.ts). Keep the two in step. */
/** How the sample is taken, from the laboratory's product. */
export type CollectionMethod = 'self' | 'home_visit'

export type TimeSlot = 'morning' | 'midday' | 'afternoon'

export interface BiomarkerGroup {
  id: string
  label: string
  biomarkers: { code: string; name: string }[]
}

/** The included blood test, described by the laboratory (Hurdle). */
export interface BloodTestPanel {
  productCode: string
  name: string
  summary: string | null
  collection: CollectionMethod
  biomarkerCount: number
  biomarkerGroups: BiomarkerGroup[]
  /** Pre-test counselling from the laboratory, e.g. fasting before lipids. */
  preparation: string[]
  medicalGuidance: string | null
  /** ISO 3166-1 alpha-2 codes the kit can be sent to. */
  countries: string[]
}

export interface CollectionAddress {
  line1: string
  line2: string | null
  city: string
  region: string | null
  postcode: string
  countryCode: string
  accessNotes: string | null
}

/** The guest's saved request; sent to the laboratory only after payment. */
export interface BloodTestRequest {
  reference: string
  status: string
  panelName: string
  /** Hurdle order number, once the order has been sent to the laboratory. */
  labOrderNumber: string | null
  address: CollectionAddress | null
  preferredWindow: { from: string; to: string } | null
  preferredTimeSlot: TimeSlot | null
  savedAt: string
}

export interface BloodTestSetup {
  test: BloodTestPanel
  request: BloodTestRequest | null
  defaults: { countryCode: string }
}

/** The guest's ring order; the HELIXA team dispatches it after payment. */
export interface RingOrder {
  reference: string
  status: string
  /** Null while a sizing kit is requested. */
  size: number | null
  sizingKit: boolean
  address: CollectionAddress | null
  savedAt: string
}

export interface RingSetup {
  sizes: number[]
  order: RingOrder | null
  /** `address` is the blood test address, offered when no ring order exists yet. */
  defaults: { countryCode: string; address: CollectionAddress | null }
}
