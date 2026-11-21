/**
 * Where the app finds the backend.
 * Development: the phone reaches your laptop's backend through `adb reverse tcp:5000 tcp:5000`.
 */
const DEV_API_BASE_URL = 'http://localhost:5000/api'
const PROD_API_BASE_URL = 'https://api.helixacruises.com/api'

export const API_BASE_URL = __DEV__ ? DEV_API_BASE_URL : PROD_API_BASE_URL

/** The public website, for pages the app links to (privacy notice, terms, support). Always the live site: the phone can't reach a local one. */
export const WEBSITE_URL = 'https://app.helixacruises.com'
