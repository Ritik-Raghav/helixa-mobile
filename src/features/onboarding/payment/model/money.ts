const formatters = new Map<string, Intl.NumberFormat>()

/** "£4,950.00" from minor units. */
export function formatMoney(amountMinor: number, currency: string) {
  let format = formatters.get(currency)
  if (!format) {
    format = new Intl.NumberFormat('en-GB', { style: 'currency', currency })
    formatters.set(currency, format)
  }
  return format.format(amountMinor / 100)
}
