import { API_BASE_URL } from '../../config/env'

const REQUEST_TIMEOUT_MS = 45_000

type ApiErrorKind = 'network' | 'timeout' | 'http'

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status?: number
  readonly code?: string
  /** The request field the server rejected, e.g. `address.postcode`. */
  readonly field?: string
  /** Seconds to wait before trying again, sent with some 429 responses. */
  readonly retryAfter?: number

  constructor(kind: ApiErrorKind, message: string, status?: number, code?: string, field?: string, retryAfter?: number) {
    super(message)
    this.kind = kind
    this.status = status
    this.code = code
    this.field = field
    this.retryAfter = retryAfter
  }
}

let sessionToken: string | null = null
let onUnauthorised: (() => void) | null = null

export function setSessionToken(token: string | null) {
  sessionToken = token
}

/** Called once when any request comes back 401, so the app can return to sign-in. */
export function setUnauthorisedHandler(handler: (() => void) | null) {
  onUnauthorised = handler
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  /** Skip the session token, e.g. for sign-in. */
  anonymous?: boolean
}

export async function api<T>(path: string, { method = 'GET', body, anonymous = false }: RequestOptions = {}): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (sessionToken && !anonymous) headers.Authorization = `Bearer ${sessionToken}`

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    })
  } catch (error) {
    const timedOut = error instanceof Error && error.name === 'AbortError'
    throw new ApiError(timedOut ? 'timeout' : 'network', 'The request could not be completed.')
  } finally {
    clearTimeout(timer)
  }

  const raw = await response.text()
  const payload = raw ? safeJson(raw) : null

  if (!response.ok) {
    if (response.status === 401 && !anonymous) onUnauthorised?.()
    const retryAfter = typeof payload?.retryAfter === 'number' ? payload.retryAfter : undefined
    throw new ApiError('http', payload?.error ?? 'The request failed.', response.status, payload?.code, payload?.field, retryAfter)
  }
  return payload as T
}

function safeJson(raw: string) {
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export interface UploadFile {
  uri: string
  name: string
  type: string
}

/** Multipart upload with progress (0 to 1). `fetch` cannot report upload progress, so this uses XMLHttpRequest. */
export function upload<T>(path: string, file: UploadFile, onProgress: (fraction: number) => void): Promise<T> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest()
    request.open('POST', `${API_BASE_URL}${path}`)
    request.timeout = 120_000
    request.setRequestHeader('Accept', 'application/json')
    if (sessionToken) request.setRequestHeader('Authorization', `Bearer ${sessionToken}`)

    request.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) onProgress(event.loaded / event.total)
    }
    request.onerror = () => reject(new ApiError('network', 'The upload could not be completed.'))
    request.ontimeout = () => reject(new ApiError('timeout', 'The upload took too long.'))
    request.onload = () => {
      const payload = request.responseText ? safeJson(request.responseText) : null
      if (request.status >= 200 && request.status < 300) return resolve(payload as T)
      if (request.status === 401) onUnauthorised?.()
      reject(new ApiError('http', payload?.error ?? 'The upload failed.', request.status, payload?.code))
    }

    const form = new FormData()
    form.append('file', file as unknown as Blob)
    request.send(form)
  })
}
