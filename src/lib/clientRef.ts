/**
 * A random UUID (version 4) for idempotent retries, e.g. a message's `clientRef`. Hermes has no
 * `crypto.randomUUID`; this needs uniqueness, not secrecy, so `Math.random` is enough.
 */
export function clientRef(): string {
  const hex = Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16))
  hex[12] = '4'
  hex[16] = ['8', '9', 'a', 'b'][Math.floor(Math.random() * 4)]
  const s = hex.join('')
  return `${s.slice(0, 8)}-${s.slice(8, 12)}-${s.slice(12, 16)}-${s.slice(16, 20)}-${s.slice(20)}`
}
