import { ApiError } from '../../../../lib/api/client'
import type { AccountField } from './accountForm'

export interface SignUpFailure {
  field?: AccountField
  message: string
}

export function describeSignUpError(error: unknown): SignUpFailure {
  if (!(error instanceof ApiError) || error.kind !== 'http') {
    return { message: "We couldn't reach HELIXA. Please check your connection and try again." }
  }

  switch (error.code) {
    case 'EMAIL_TAKEN':
      return { field: 'email', message: 'An account already exists with this email. Try signing in instead.' }
    case 'EMAIL_NOT_VERIFIED':
      return { field: 'email', message: 'Please confirm your email address again to continue.' }
    case 'PHONE_INVALID':
      return { field: 'phoneNumber', message: 'Please check your phone number and dialling code.' }
    case 'PHONE_NOT_VERIFIED':
      return { field: 'phoneNumber', message: 'Please verify your mobile number again to continue.' }
    case 'COUNTRY_NOT_SUPPORTED':
      return { field: 'country', message: 'HELIXA is not yet available in this country.' }
    case 'UNDERAGE':
      return { field: 'dateOfBirth', message: 'You must be 18 or older to join HELIXA.' }
    case 'INVALID_DATE_OF_BIRTH':
      return { field: 'dateOfBirth', message: 'Please enter a valid date of birth.' }
    case 'PASSWORD_TOO_WEAK':
      return { field: 'password', message: 'Please choose a stronger password.' }
  }

  if (error.status === 429) return { message: 'Too many attempts. Please wait a moment before trying again.' }
  if (error.code === 'VALIDATION_ERROR') return { message: 'Some details are missing or invalid. Please check the form.' }
  return { message: 'Something went wrong while creating your account. Please try again.' }
}
