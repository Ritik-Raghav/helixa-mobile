import React, { useState } from 'react'
import { LayoutAnimation, Linking, Pressable, StyleSheet, Text, View } from 'react-native'
import { Card } from '../../../../components/ui/Card'
import { Switch } from '../../../../components/ui/Switch'
import { requestNotificationPermission } from '../../../../lib/notifications/notificationPermission'
import { colors, fonts, space, text } from '../../../../theme/tokens'
import { NOTIFICATION_CHANNELS } from '../model/consentContent'
import type { NotificationChannel, NotificationPreferences as Preferences } from '../model/types'

interface NotificationPreferencesProps {
  value: Preferences
  onChange: (channel: NotificationChannel, enabled: boolean) => void
}

type PushNotice = null | 'denied' | 'blocked'

/** Optional notification channels. Safety-critical messages are always sent (R-NOTIF-2). */
export function NotificationPreferences({ value, onChange }: NotificationPreferencesProps) {
  const [notice, setNotice] = useState<PushNotice>(null)

  const showNotice = (next: PushNotice) => {
    if (next === notice) return
    LayoutAnimation.configureNext(LayoutAnimation.create(260, 'easeInEaseOut', 'opacity'))
    setNotice(next)
  }

  const handleChange = async (channel: NotificationChannel, enabled: boolean) => {
    if (channel === 'push' && enabled) {
      const permission = await requestNotificationPermission()
      if (permission !== 'granted') return showNotice(permission)
    }
    if (channel === 'push') showNotice(null)
    onChange(channel, enabled)
  }

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          Notification preferences
        </Text>
        <Text style={styles.text}>
          Choose how we let you know about updates. Important safety messages are always sent by email and SMS.
        </Text>
      </View>

      <View>
        {NOTIFICATION_CHANNELS.map(({ channel, title, description, Icon }, index) => (
          <View key={channel} style={[styles.row, index > 0 && styles.rowDivider]}>
            <View style={[styles.icon, value[channel] && styles.iconOn]}>
              <Icon size={16} strokeWidth={1.7} color={value[channel] ? colors.teal : colors.gold} />
            </View>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>{title}</Text>
              <Text style={styles.rowDescription}>{description}</Text>
            </View>
            <Switch
              value={value[channel]}
              onValueChange={(enabled) => handleChange(channel, enabled)}
              accessibilityLabel={`${title} notifications`}
            />
          </View>
        ))}
      </View>

      {notice && (
        <View style={styles.notice} accessibilityLiveRegion="polite">
          <Text style={styles.noticeText}>
            {notice === 'blocked'
              ? 'Notifications are turned off for HELIXA on this phone. You can allow them in your phone settings.'
              : 'HELIXA needs your permission to send notifications. You can try again at any time.'}
          </Text>
          {notice === 'blocked' && (
            <Pressable accessibilityRole="button" onPress={() => Linking.openSettings().catch(() => undefined)} hitSlop={8}>
              <Text style={styles.noticeAction}>Open settings</Text>
            </Pressable>
          )}
        </View>
      )}
    </Card>
  )
}

const styles = StyleSheet.create({
  card: {
    gap: space[4],
    paddingTop: space[6],
  },
  header: {
    gap: space[2],
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 26,
    lineHeight: 33,
    color: colors.teal,
  },
  text: {
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 21,
    color: colors.textSecondary,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingVertical: space[4],
  },
  rowDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  icon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.goldLight,
    borderRadius: 18,
    backgroundColor: colors.ivorySoft,
  },
  iconOn: {
    borderColor: 'rgba(30, 74, 72, 0.2)',
    backgroundColor: colors.neutralBg,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.md,
    color: colors.text,
  },
  rowDescription: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  notice: {
    gap: space[2],
    padding: space[3],
    borderRadius: 12,
    backgroundColor: colors.pendingBg,
  },
  noticeText: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 18,
    color: colors.text,
  },
  noticeAction: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xs,
    color: colors.teal,
    textDecorationLine: 'underline',
  },
})
