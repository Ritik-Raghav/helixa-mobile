import type { CollectionAddress } from './types'

export const ACCESS_NOTES_MAX = 300

export interface AddressValues {
  line1: string
  line2: string
  city: string
  region: string
  postcode: string
  countryCode: string
  accessNotes: string
}

export type AddressField = keyof AddressValues
export type AddressErrors = Partial<Record<AddressField, string>>

/** Display order, also used to scroll to the first problem. */
export const ADDRESS_FIELDS: readonly AddressField[] = ['line1', 'line2', 'city', 'region', 'postcode', 'countryCode', 'accessNotes']

/** Server field names ("address.postcode") mapped to form fields ("postcode"). */
export const SERVER_ADDRESS_FIELDS: Record<string, AddressField> = {
  'address.line1': 'line1',
  'address.line2': 'line2',
  'address.city': 'city',
  'address.region': 'region',
  'address.postcode': 'postcode',
  'address.countryCode': 'countryCode',
  'address.accessNotes': 'accessNotes',
}

const POSTCODE = /^[A-Za-z0-9][A-Za-z0-9 -]*$/

/** The same rules as the website's address schema and the server's validator. */
export function validateAddress(values: AddressValues): AddressErrors {
  const errors: AddressErrors = {}
  if (!values.line1.trim()) errors.line1 = 'Please enter the first line of the address.'
  else if (values.line1.trim().length > 120) errors.line1 = 'Please use 120 characters or fewer.'
  if (values.line2.trim().length > 120) errors.line2 = 'Please use 120 characters or fewer.'
  if (!values.city.trim()) errors.city = 'Please enter the town or city.'
  else if (values.city.trim().length > 80) errors.city = 'Please use 80 characters or fewer.'
  if (values.region.trim().length > 80) errors.region = 'Please use 80 characters or fewer.'
  const postcode = values.postcode.trim()
  if (postcode.length < 2) errors.postcode = 'Please enter the postcode.'
  else if (postcode.length > 12 || !POSTCODE.test(postcode)) errors.postcode = 'Please enter a valid postcode.'
  if (values.countryCode.length !== 2) errors.countryCode = 'Please choose a country.'
  if (values.accessNotes.trim().length > ACCESS_NOTES_MAX) errors.accessNotes = `Please use ${ACCESS_NOTES_MAX} characters or fewer.`
  return errors
}

export function initialAddress(address: CollectionAddress | null | undefined, defaultCountry: string, countries: readonly string[]): AddressValues {
  return {
    line1: address?.line1 ?? '',
    line2: address?.line2 ?? '',
    city: address?.city ?? '',
    region: address?.region ?? '',
    postcode: address?.postcode ?? '',
    countryCode: address?.countryCode ?? (countries.includes(defaultCountry) ? defaultCountry : (countries[0] ?? '')),
    accessNotes: address?.accessNotes ?? '',
  }
}

const orNull = (value: string) => value.trim() || null

export function toAddressPayload(values: AddressValues): CollectionAddress {
  return {
    line1: values.line1.trim(),
    line2: orNull(values.line2),
    city: values.city.trim(),
    region: orNull(values.region),
    postcode: values.postcode.trim().toUpperCase(),
    countryCode: values.countryCode,
    accessNotes: orNull(values.accessNotes),
  }
}

/** One line for summaries: "12 Rhine Street, London SW1A 1AA". */
export const addressLine = (address: CollectionAddress | null) =>
  address ? [address.line1, address.line2, `${address.city} ${address.postcode}`].filter(Boolean).join(', ') : ''
