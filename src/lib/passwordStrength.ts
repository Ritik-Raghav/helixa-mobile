export type PasswordStrengthLevel = 0 | 1 | 2 | 3 | 4

export const PASSWORD_MIN_LENGTH = 10

const LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong'] as const

/** UI feedback only (same scoring as the website). The server enforces the real rules. */
export function getPasswordStrength(password: string): { level: PasswordStrengthLevel; label: string } {
  if (!password) return { level: 0, label: LABELS[0] }

  let score = 0
  if (password.length >= PASSWORD_MIN_LENGTH) score++
  if (password.length >= 14) score++
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++
  if (/\d/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++

  const level = (password.length < PASSWORD_MIN_LENGTH ? 1 : Math.min(4, Math.max(1, score - 1))) as PasswordStrengthLevel
  return { level, label: LABELS[level] }
}
