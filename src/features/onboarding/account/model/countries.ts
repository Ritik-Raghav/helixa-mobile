/**
 * Countries offered at registration, the same list as the website and the backend's
 * config/supportedCountries.js. Confirm the final list with the business.
 */
export interface Country {
  code: string // ISO 3166-1 alpha-2
  name: string
  dialCode: string
  /** Short label for the dialling-code picker, e.g. "+44 (UK)". */
  shortName: string
}

export const COUNTRIES: readonly Country[] = [
  { code: 'GB', name: 'United Kingdom', dialCode: '+44', shortName: 'UK' },
  { code: 'IE', name: 'Ireland', dialCode: '+353', shortName: 'IE' },
  { code: 'FR', name: 'France', dialCode: '+33', shortName: 'FR' },
  { code: 'DE', name: 'Germany', dialCode: '+49', shortName: 'DE' },
  { code: 'CH', name: 'Switzerland', dialCode: '+41', shortName: 'CH' },
  { code: 'AT', name: 'Austria', dialCode: '+43', shortName: 'AT' },
  { code: 'NL', name: 'Netherlands', dialCode: '+31', shortName: 'NL' },
  { code: 'BE', name: 'Belgium', dialCode: '+32', shortName: 'BE' },
  { code: 'LU', name: 'Luxembourg', dialCode: '+352', shortName: 'LU' },
  { code: 'MC', name: 'Monaco', dialCode: '+377', shortName: 'MC' },
  { code: 'ES', name: 'Spain', dialCode: '+34', shortName: 'ES' },
  { code: 'PT', name: 'Portugal', dialCode: '+351', shortName: 'PT' },
  { code: 'IT', name: 'Italy', dialCode: '+39', shortName: 'IT' },
  { code: 'GR', name: 'Greece', dialCode: '+30', shortName: 'GR' },
  { code: 'SE', name: 'Sweden', dialCode: '+46', shortName: 'SE' },
  { code: 'NO', name: 'Norway', dialCode: '+47', shortName: 'NO' },
  { code: 'DK', name: 'Denmark', dialCode: '+45', shortName: 'DK' },
  { code: 'AE', name: 'United Arab Emirates', dialCode: '+971', shortName: 'UAE' },
  { code: 'US', name: 'United States', dialCode: '+1', shortName: 'US' },
  { code: 'CA', name: 'Canada', dialCode: '+1', shortName: 'CA' },
  { code: 'SG', name: 'Singapore', dialCode: '+65', shortName: 'SG' },
  { code: 'HK', name: 'Hong Kong', dialCode: '+852', shortName: 'HK' },
  { code: 'AU', name: 'Australia', dialCode: '+61', shortName: 'AU' },
]

/**
 * Dialling codes accepted for the mobile number: every country above, plus countries whose numbers
 * are accepted for the code check without being a country of residence.
 */
export const PHONE_COUNTRIES: readonly Country[] = [
  ...COUNTRIES,
  { code: 'IN', name: 'India', dialCode: '+91', shortName: 'IN' },
]

export const DEFAULT_COUNTRY = 'GB'

export const COUNTRY_OPTIONS = COUNTRIES.map((c) => ({ value: c.code, label: c.name }))

export const dialLabel = (code: string) => {
  const country = findCountry(code)
  return country ? `${country.dialCode} ${country.shortName}` : 'Code'
}

export const DIAL_CODE_OPTIONS = PHONE_COUNTRIES.map((c) => ({ value: c.code, label: c.dialCode, detail: c.name }))

export function findCountry(code: string): Country | undefined {
  return PHONE_COUNTRIES.find((c) => c.code === code)
}

/** The country whose dialling code an E.164 number starts with (longest code first, so +353 beats +3…). */
export function countryOfPhone(e164: string): Country | undefined {
  return [...PHONE_COUNTRIES].sort((a, b) => b.dialCode.length - a.dialCode.length).find((c) => e164.startsWith(c.dialCode))
}
