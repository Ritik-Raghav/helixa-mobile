/** HELIXA design tokens, matching helix-frontend/src/styles/tokens.css. Keep the two in step. */
export const colors = {
  ivory: '#F6F1EA',
  ivorySoft: '#FAF7F2',
  ivoryDeep: '#EFE8DC',
  surface: '#FFFFFF',
  border: '#E7DFD3',
  borderSoft: '#F2ECE1',

  teal: '#1E4A48',
  tealHover: '#163836',
  tealPressed: '#13302F',
  tealTint: 'rgba(30, 74, 72, 0.06)',
  tealDisabled: '#9DB2B0',
  gold: '#B89B6E',
  goldLight: '#D4BC92',
  goldHover: '#A3875B',
  goldTint: 'rgba(184, 155, 110, 0.1)',

  text: '#2E2B28',
  textSecondary: '#6E6862',
  textMuted: '#968E85',
  textOnTeal: '#FAF7F2',

  sage: '#7E8C6E',
  sageBg: '#EEF0E8',
  sageInk: '#556345',
  sageBorder: '#DEE3D7',
  rose: '#C2877A',
  roseBg: '#F7ECE8',
  roseInk: '#8C554A',
  roseBorder: '#ECD9D4',

  success: '#4E7D5E',
  successBg: '#E6F0E8',
  pending: '#A87A35',
  pendingBg: '#F6ECDA',
  urgent: '#A5463C',
  urgentBg: '#F6E2DE',
  neutralBg: '#E4EEEC',
} as const

export const space = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
} as const

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const

export const fonts = {
  serifLight: 'CormorantGaramond-Light',
  serif: 'CormorantGaramond-Regular',
  serifItalic: 'CormorantGaramond-Italic',
  serifMedium: 'CormorantGaramond-Medium',
  sansLight: 'Manrope-Light',
  sans: 'Manrope-Regular',
  sansMedium: 'Manrope-Medium',
  sansSemiBold: 'Manrope-SemiBold',
  sansBold: 'Manrope-Bold',
} as const

export const text = {
  xxs: 11,
  xs: 12,
  sm: 14,
  md: 15,
  lg: 18,
} as const

export const shadow = {
  card: {
    shadowColor: colors.teal,
    shadowOpacity: 0.08,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 12 },
    elevation: 3,
  },
  button: {
    shadowColor: colors.teal,
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
} as const

export const duration = {
  fast: 160,
  base: 260,
  slow: 600,
} as const
