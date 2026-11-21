import type { AuthUser, Onboarding } from '../../auth/model/types'

/** The `{ user, onboarding }` body every onboarding endpoint returns. */
export interface ProgressResponse {
  user: AuthUser
  onboarding: Onboarding
}
