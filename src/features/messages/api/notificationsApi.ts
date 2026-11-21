import { api } from '../../../lib/api/client'
import type { AppNotification, NotificationList, UnreadCounts } from '../model/types'

/** GET /api/notifications: the latest 100 (message notifications live in Messages). */
export const getNotifications = () => api<NotificationList>('/notifications')

/** GET /api/notifications/unread: for the bell and the Messages badge. */
export const getUnreadCounts = () => api<UnreadCounts>('/notifications/unread')

export const markRead = (id: string) =>
  api<{ notification: AppNotification }>(`/notifications/${encodeURIComponent(id)}/read`, { method: 'POST', body: {} }).then(
    (data) => data.notification,
  )

/** Items that must be acknowledged stay unread until they are. */
export const markAllRead = () => api<NotificationList>('/notifications/read-all', { method: 'POST', body: {} })

export const acknowledge = (id: string) =>
  api<{ notification: AppNotification }>(`/notifications/${encodeURIComponent(id)}/acknowledge`, { method: 'POST', body: {} }).then(
    (data) => data.notification,
  )
