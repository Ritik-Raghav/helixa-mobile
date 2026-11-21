/** The six onboarding steps, in order, matching the website (helix-frontend/src/features/onboarding/config/steps.ts). */
export const ONBOARDING_STEPS = [
  { id: 'account', label: 'Account' },
  { id: 'route', label: 'Route' },
  { id: 'consent', label: 'Consent' },
  { id: 'assessment', label: 'Assessment' },
  { id: 'diagnostics', label: 'Diagnostics' },
  { id: 'payment', label: 'Payment' },
] as const

export type OnboardingStepId = (typeof ONBOARDING_STEPS)[number]['id']

export const stepIndex = (id: string) => ONBOARDING_STEPS.findIndex((step) => step.id === id)

export const isOnboardingStep = (id: string): id is OnboardingStepId => stepIndex(id) >= 0
