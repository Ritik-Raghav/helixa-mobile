export type GuestRoute = 'voyage' | 'non-voyage'

export interface AuthUser {
  id: string
  fullName: string
  email: string
  route: GuestRoute | null
}

export interface Onboarding {
  currentStep: string
  completedSteps: string[]
}

export interface AppSignInResponse {
  token: string
  expiresAt: string
  user: AuthUser
  onboarding: Onboarding
}

export interface MeResponse {
  user: AuthUser
  onboarding: Onboarding
}

export interface Credentials {
  email: string
  password: string
}
