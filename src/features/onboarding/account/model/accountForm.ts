import type { DateParts } from '../../../../components/ui/dateParts'
import { PASSWORD_MIN_LENGTH } from '../../../../lib/passwordStrength'
import { DEFAULT_COUNTRY, findCountry } from './countries'

export const MIN_AGE = 18
export const MAX_AGE = 120

export interface AccountForm {
  fullName: string
  email: string
  phoneCountry: string
  phoneNumber: string
  dateOfBirth: DateParts
  country: string | null
  password: string
  confirmPassword: string
  isAdult: boolean
  isResident: boolean
  canReceiveMedication: boolean
}

export type AccountField = keyof AccountForm
export type AccountErrors = Partial<Record<AccountField, string>>

export const EMPTY_ACCOUNT: AccountForm = {
  fullName: '',
  email: '',
  phoneCountry: DEFAULT_COUNTRY,
  phoneNumber: '',
  dateOfBirth: { day: null, month: null, year: null },
  country: DEFAULT_COUNTRY,
  password: '',
  confirmPassword: '',
  isAdult: false,
  isResident: false,
  canReceiveMedication: false,
}

/** Fields in screen order, so the first error can be scrolled into view. */
export const FIELD_ORDER: readonly AccountField[] = [
  'fullName',
  'dateOfBirth',
  'country',
  'email',
  'phoneNumber',
  'password',
  'confirmPassword',
  'isAdult',
  'isResident',
  'canReceiveMedication',
]

export const ELIGIBILITY = [
  { name: 'isAdult', label: 'I confirm I am 18 years or older.' },
  { name: 'isResident', label: 'I confirm I am a resident of a country where HELIXA operates.' },
  { name: 'canReceiveMedication', label: 'I confirm I can receive medication and formulations at my address.' },
] as const

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const normalisePhone = (value: string) => value.replace(/[\s()-]/g, '').replace(/^0+/, '')

function ageOn({ day, month, year }: DateParts, today = new Date()) {
  if (!day || !month || !year) return null
  let age = today.getFullYear() - year
  const beforeBirthday = today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day)
  if (beforeBirthday) age -= 1
  return age
}

/** Mirrors the website's accountSchema. The server is the final authority. */
export function validateAccount(values: AccountForm): AccountErrors {
  const errors: AccountErrors = {}
  const name = values.fullName.trim()
  const email = values.email.trim()
  const phone = normalisePhone(values.phoneNumber.trim())
  const age = ageOn(values.dateOfBirth)

  if (name.length < 2) errors.fullName = 'Please enter your full name.'
  else if (name.length > 120) errors.fullName = 'Please use 120 characters or fewer.'

  if (!email) errors.email = 'Please enter your email address.'
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'Please enter a valid email address.'

  if (!findCountry(values.phoneCountry)) errors.phoneNumber = 'Please choose a dialling code.'
  else if (!values.phoneNumber.trim()) errors.phoneNumber = 'Please enter your phone number.'
  else if (!/^\d{6,14}$/.test(phone)) errors.phoneNumber = 'Please enter a valid phone number.'

  if (age === null) errors.dateOfBirth = 'Please enter your date of birth.'
  else if (age < MIN_AGE) errors.dateOfBirth = `You must be ${MIN_AGE} or older to join HELIXA.`
  else if (age > MAX_AGE) errors.dateOfBirth = 'Please enter a valid date of birth.'

  if (!values.country) errors.country = 'Please choose your country of residence.'

  if (values.password.length < PASSWORD_MIN_LENGTH) errors.password = `Use at least ${PASSWORD_MIN_LENGTH} characters.`
  else if (!/[A-Za-z]/.test(values.password)) errors.password = 'Include at least one letter.'
  else if (!/\d/.test(values.password)) errors.password = 'Include at least one number.'

  if (!values.confirmPassword) errors.confirmPassword = 'Please confirm your password.'
  else if (values.password !== values.confirmPassword) errors.confirmPassword = 'Passwords do not match.'

  for (const { name: field } of ELIGIBILITY) {
    if (!values[field]) errors[field] = 'Please confirm each statement to continue.'
  }

  return errors
}

const pad = (value: number) => String(value).padStart(2, '0')

/** The number as E.164 (dialling code + digits), or null while it isn't a valid number yet. */
export function phoneE164(values: Pick<AccountForm, 'phoneCountry' | 'phoneNumber'>) {
  const dialCode = findCountry(values.phoneCountry)?.dialCode
  const digits = normalisePhone(values.phoneNumber.trim())
  return dialCode && /^\d{6,14}$/.test(digits) ? `${dialCode}${digits}` : null
}

/** The address as sign-up stores it, or null while it isn't a valid address yet. */
export function emailTarget(values: Pick<AccountForm, 'email'>) {
  const email = values.email.trim().toLowerCase()
  return EMAIL_PATTERN.test(email) ? email : null
}

/** Proofs from the code checks, when the server asks for them. */
export interface ContactProofs {
  phoneVerificationToken?: string
  emailVerificationToken?: string
}

export function toSignUpRequest(values: AccountForm, proofs: ContactProofs = {}) {
  const { day, month, year } = values.dateOfBirth
  return {
    fullName: values.fullName.trim(),
    email: values.email.trim().toLowerCase(),
    emailVerificationToken: proofs.emailVerificationToken,
    phone: `${findCountry(values.phoneCountry)?.dialCode ?? ''}${normalisePhone(values.phoneNumber.trim())}`,
    phoneVerificationToken: proofs.phoneVerificationToken,
    dateOfBirth: `${year}-${pad(month ?? 0)}-${pad(day ?? 0)}`,
    countryOfResidence: values.country ?? '',
    password: values.password,
    eligibility: {
      isAdult: values.isAdult,
      isResident: values.isResident,
      canReceiveMedication: values.canReceiveMedication,
    },
  }
}

export type SignUpRequest = ReturnType<typeof toSignUpRequest>
