/** One consent statement as stored on the server (audit.ConsentDocument). */
export interface ConsentDefinition {
  key: string
  title: string
  summary: string | null
  body: string
  required: boolean
}

export type NotificationChannel = 'email' | 'sms' | 'push'
export type NotificationPreferences = Record<NotificationChannel, boolean>

/** GET /api/onboarding/consents: the wording in force plus the guest's own previous choices. */
export interface ConsentSet {
  version: string
  /** YYYY-MM-DD */
  effectiveAt: string
  consents: ConsentDefinition[]
  /** Keys this guest has already accepted in this version (empty on a first visit). */
  accepted: string[]
  notificationPreferences: NotificationPreferences
}
