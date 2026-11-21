export const MAX_FILE_MB = 20
export const MAX_ATTACHMENTS = 5
export const MAX_MESSAGE_LENGTH = 4000
export const MAX_SUBJECT_LENGTH = 120

const ACCEPTED_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png', 'image/heic', 'image/heif'])
const ACCEPTED_EXTENSIONS = /\.(pdf|jpe?g|png|heic|heif)$/i

/** Why a picked file can't be attached, or null. The server checks again (type by content, size). */
export function fileProblem(file: { name: string; type: string; size: number | null }) {
  if (!ACCEPTED_TYPES.has(file.type) && !ACCEPTED_EXTENSIONS.test(file.name)) return 'Please attach a PDF, JPG, PNG or HEIC file.'
  if (file.size !== null && file.size > MAX_FILE_MB * 1024 * 1024) return `This file is larger than ${MAX_FILE_MB} MB.`
  return null
}
