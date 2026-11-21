import { api } from '../../../../lib/api/client'
import type { GuestRoute } from '../../../auth/model/types'
import type { ProgressResponse } from '../../api/types'

/** PUT /api/onboarding/route: records the guest's route (a flag, not a medical decision: BR-10). */
export const saveRoute = (route: GuestRoute) =>
  api<ProgressResponse>('/onboarding/route', { method: 'PUT', body: { route } })
