import { ApiError } from '../../../../lib/api/client'

export const describeSaveError = (failure: unknown, what: string, knownCodes: readonly string[]): string => {
  if (failure instanceof ApiError) {
    if (failure.kind !== 'http') return "We couldn't reach HELIXA. Please check your connection and try again."
    if (failure.status === 401) return 'Your session has ended. Please sign in again to continue.'
    if (failure.code && knownCodes.includes(failure.code)) return failure.message
  }
  return `Something went wrong while saving your ${what}. Please try again.`
}

/** The server's field for a validation error, if it named one. */
export const serverField = (failure: unknown) => (failure instanceof ApiError && failure.kind === 'http' ? failure.field : undefined)
