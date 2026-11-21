const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const pad = (n: number) => String(n).padStart(2, '0')

/** "13 November 2026" */
export const formatDate = (iso: string) => {
  const date = new Date(iso)
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`
}

/** "13 Nov, 18:26" (24-hour, like the website). */
export const formatDateTime = (iso: string) => {
  const date = new Date(iso)
  return `${date.getDate()} ${MONTHS[date.getMonth()].slice(0, 3)}, ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/** An appointment in the laboratory's time zone, falling back to the phone's when that zone isn't available. */
export const formatAppointment = (iso: string, timeZone: string) => {
  try {
    return new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone }).format(new Date(iso))
  } catch {
    const date = new Date(iso)
    return `${WEEKDAYS[date.getDay()]} ${date.getDate()} ${MONTHS[date.getMonth()].slice(0, 3)}, ${pad(date.getHours())}:${pad(date.getMinutes())}`
  }
}

/** What is happening while each step is the current one (same wording as the website). */
export const CURRENT_TEXT: Record<string, string> = {
  kit_dispatched: 'Your kit is being prepared for dispatch.',
  kit_delivered: 'Your kit is on its way to you.',
  collection_booked: 'The laboratory will contact you to arrange your visit.',
  sample_collected: 'Take your sample when you are ready, following the instructions in your kit, then post it back.',
  lab_received: 'Your sample is on its way to the laboratory.',
  analysing: 'The laboratory has your sample and will analyse it shortly.',
  result_received: 'The laboratory is analysing your sample.',
}

export const HOME_VISIT_TEXT: Record<string, string> = {
  sample_collected: 'Your phlebotomist will collect your sample at your appointment.',
}
