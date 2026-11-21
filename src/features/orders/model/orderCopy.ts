import { Droplet, FlaskConical, Leaf, Package, Pill, Ruler, ScanLine, Watch, type LucideIcon } from 'lucide-react-native'
import { bloodTestCopy, ringCopy, type StatusCopy } from '../../dashboard/model/statusCopy'
import type { OrderSummary, OrderType } from './types'

export const ORDER_TYPES: Record<OrderType, { label: string; icon: LucideIcon }> = {
  blood_test: { label: 'Blood test', icon: Droplet },
  repeat_blood_test: { label: 'Repeat blood test', icon: FlaskConical },
  scan: { label: 'Scan', icon: ScanLine },
  repeat_scan: { label: 'Repeat scan', icon: ScanLine },
  ring: { label: 'Monitoring ring', icon: Watch },
  ring_sizing_kit: { label: 'Ring sizing kit', icon: Ruler },
  medication: { label: 'Medication', icon: Pill },
  formulation: { label: 'Botanical formulation', icon: Leaf },
}

export const typeOf = (type: string) => ORDER_TYPES[type as OrderType] ?? { label: 'Order', icon: Package }

/** Medication (PRD §12.10) and formulation (§12.11) states. Both are charged separately (BR-06). Same words as the website. */
const FULFILMENT: Record<string, StatusCopy> = {
  prescription_ready: { tone: 'pending', chip: 'Ready', headline: 'Prescription ready', text: 'Your prescription is ready. The HELIXA team will guide you through payment and delivery.' },
  approved: { tone: 'pending', chip: 'Approved', headline: 'Approved', text: 'Your formulation is approved. The HELIXA team will guide you through payment and delivery.' },
  payment_due: { tone: 'pending', chip: 'Payment due', headline: 'Payment due', text: 'This is charged separately. The HELIXA team will be in touch about payment.' },
  processing: { tone: 'pending', chip: 'Being prepared', headline: 'Being prepared', text: 'The pharmacy is preparing your medication.' },
  preparing: { tone: 'pending', chip: 'Being prepared', headline: 'Being prepared', text: 'Your formulation is being prepared.' },
  dispatched: { tone: 'pending', chip: 'On its way', headline: 'Dispatched', text: 'It is on its way to you.' },
  delivered: { tone: 'success', chip: 'Delivered', headline: 'Delivered', text: 'Delivered.' },
  review_due: { tone: 'pending', chip: 'Review due', headline: 'Review due', text: 'Your HELIXA doctor will review it with you before a refill.' },
  on_hold: { tone: 'pending', chip: 'On hold', headline: 'On hold', text: 'The HELIXA team will be in touch.' },
  declined: { tone: 'neutral', chip: 'Declined', headline: 'Declined', text: 'This was declined.' },
}

/** Status chip and the plain next step, in the same words as Home. */
export function orderCopy(order: OrderSummary): StatusCopy {
  if (order.type === 'blood_test' || order.type === 'repeat_blood_test') {
    return bloodTestCopy({ status: order.status, reportId: order.reportId })
  }
  if (order.type === 'ring') return ringCopy({ status: order.status, size: order.size, sizingKit: order.sizingKit })
  if (order.status === 'cancelled') return { tone: 'neutral', chip: 'Cancelled', headline: 'Cancelled', text: 'This order was cancelled.' }
  const fulfilment = FULFILMENT[order.status]
  if ((order.type === 'medication' || order.type === 'formulation') && fulfilment) return fulfilment
  if (order.actionRequired) return { tone: 'urgent', chip: 'Action needed', headline: 'Action needed', text: 'Please check your messages from the HELIXA team.' }
  return order.completed
    ? { tone: 'success', chip: 'Complete', headline: 'Complete', text: 'This order is complete.' }
    : { tone: 'pending', chip: 'In progress', headline: 'In progress', text: 'The HELIXA team will keep this page up to date.' }
}

export const RING_CURRENT_TEXT: Record<string, string> = {
  processing: 'The HELIXA team is preparing your ring.',
  dispatched: 'Your ring is being packed for dispatch.',
  delivered: 'Your ring is on its way to you.',
  connected: 'Connect your ring to your HELIXA account to start monitoring.',
}
