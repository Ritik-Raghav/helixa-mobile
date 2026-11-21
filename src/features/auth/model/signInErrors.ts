import { ApiError } from '../../../lib/api/client'

export function describeSignInError(error: unknown): string {
  if (!(error instanceof ApiError) || error.kind !== 'http') {
    return "We couldn't reach HELIXA. Please check your connection and try again."
  }
  switch (error.status) {
    case 400:
    case 401:
      return 'The email or password you entered is incorrect.'
    case 423:
      return 'Your account is temporarily locked. Please contact the Concierge Desk.'
    case 429:
      return 'Too many attempts. Please wait a moment before trying again.'
    default:
      return 'Something went wrong while signing you in. Please try again.'
  }
}
