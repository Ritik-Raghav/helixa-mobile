import React, { useCallback, useEffect, useState } from 'react'
import { Alert as NativeAlert, StyleSheet, Text, View } from 'react-native'
import { Building2, CircleCheck, Download, RotateCcw, Users } from 'lucide-react-native'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { SkeletonCard } from '../../../components/ui/SkeletonCard'
import { Switch } from '../../../components/ui/Switch'
import { ApiError } from '../../../lib/api/client'
import { colors, fonts, radius, space, text } from '../../../theme/tokens'
import { getConsents, requestExport, reviewConsents, setConsent } from '../api/profileApi'
import { SettingsGroup } from '../components/SettingsGroup'
import { SettingsRow } from '../components/SettingsRow'
import { SubScreen } from '../components/SubScreen'
import { formatDate } from '../model/format'
import type { ConsentItem, ConsentOverview } from '../model/types'
import { setProfile, useProfile } from '../state/profileStore'

type Consents = { status: 'loading' } | { status: 'error' } | { status: 'ready'; data: ConsentOverview }

function consentDetail(item: ConsentItem) {
  if (item.outdated) return `Earlier version (${item.version}) · please confirm`
  if (item.status === 'given' && item.at) return `Given ${formatDate(item.at)}`
  if (item.status === 'withdrawn' && item.at) return `Withdrawn ${formatDate(item.at)}`
  if (item.status === 'declined') return 'Not given'
  return item.required ? 'Required' : 'Not given'
}

/** One consent: its full wording (never cut), the status under it, a switch for optional ones. */
function ConsentRow({ item, busy, onToggle }: { item: ConsentItem; busy: boolean; onToggle: (value: boolean) => void }) {
  const confirmed = item.status === 'given' && !item.outdated
  return (
    <View style={styles.consent} accessible={item.required} accessibilityLabel={item.required ? `${item.title}. ${consentDetail(item)}` : undefined}>
      <View style={styles.consentText}>
        <Text style={styles.consentTitle}>{item.title}</Text>
        <Text style={[styles.consentDetail, item.outdated && styles.consentOutdated]}>{consentDetail(item)}</Text>
      </View>
      {item.required ? (
        confirmed ? (
          <CircleCheck size={18} color={colors.success} strokeWidth={1.9} />
        ) : null
      ) : (
        <Switch value={item.status === 'given'} onValueChange={onToggle} accessibilityLabel={item.title} disabled={busy} />
      )}
    </View>
  )
}

/** G47 privacy: consents (optional ones can be changed), who receives data, and a copy of your data. */
export function PrivacyScreen() {
  const { state: profile } = useProfile()
  const [consents, setConsents] = useState<Consents>({ status: 'loading' })
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const load = useCallback(async () => {
    setConsents({ status: 'loading' })
    try {
      setConsents({ status: 'ready', data: await getConsents() })
    } catch {
      setConsents({ status: 'error' })
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const run = async (key: string, action: () => Promise<void>, failure: string) => {
    setBusy(key)
    setError(null)
    setNotice(null)
    try {
      await action()
    } catch (problem) {
      setError(problem instanceof ApiError && problem.status === 409 ? problem.message : failure)
    } finally {
      setBusy(null)
    }
  }

  const toggle = (item: ConsentItem, accepted: boolean) =>
    run(
      item.key,
      async () => {
        setConsents({ status: 'ready', data: await setConsent(item.key, accepted) })
        if (!accepted) setNotice('Consent withdrawn. Anything already shared stays as it was.')
      },
      "We couldn't change this consent. Please try again.",
    )

  const confirmRequired = (version: string) =>
    run(
      'review',
      async () => {
        setConsents({ status: 'ready', data: await reviewConsents(version) })
        setNotice('Thank you. Your consents are up to date.')
      },
      "We couldn't record your consent. Please try again.",
    )

  const askForExport = () =>
    NativeAlert.alert(
      'Request a copy of your data?',
      'The Concierge Desk will send it to you securely within one month, usually much sooner.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Request',
          onPress: () => run('export', async () => setProfile(await requestExport()), "We couldn't send your request. Please try again."),
        },
      ],
    )

  const data = consents.status === 'ready' ? consents.data : null
  const needsReview = data?.items.some((item) => item.required && (item.outdated || item.status !== 'given'))
  const exportRequest = profile.status === 'ready' ? profile.data.requests.export : null
  const exportPending = exportRequest?.status === 'requested' || exportRequest?.status === 'pending_approval'

  return (
    <SubScreen title="Privacy and data">
      {error ? <Alert tone="error">{error}</Alert> : null}
      {notice ? <Alert tone="info">{notice}</Alert> : null}

      {consents.status === 'loading' ? <SkeletonCard label="Loading your consents" /> : null}
      {consents.status === 'error' ? (
        <View style={styles.stack}>
          <Alert tone="error">We couldn't load your consents.</Alert>
          <Button variant="secondary" onPress={load} iconEnd={<RotateCcw size={15} color={colors.teal} />} style={styles.self}>
            Try again
          </Button>
        </View>
      ) : null}
      {data ? (
        <>
          {needsReview ? (
            <View style={styles.review}>
              <Text style={styles.reviewTitle}>The consent wording has been updated</Text>
              <Text style={styles.reviewText}>{`Please confirm the required consents (version ${data.currentVersion}) to keep using HELIXA.`}</Text>
              <Button onPress={() => confirmRequired(data.currentVersion)} loading={busy === 'review'}>
                Confirm required consents
              </Button>
            </View>
          ) : null}
          <SettingsGroup title="Required" plain>
            {data.items
              .filter((item) => item.required)
              .map((item) => (
                <ConsentRow key={item.key} item={item} busy={busy !== null} onToggle={() => undefined} />
              ))}
          </SettingsGroup>
          <SettingsGroup
            plain
            title="Optional"
            footer="What you have agreed to, and when. Withdrawing an optional consent never removes your reports or history."
          >
            {data.items
              .filter((item) => !item.required)
              .map((item) => (
                <ConsentRow key={item.key} item={item} busy={busy !== null} onToggle={(value) => toggle(item, value)} />
              ))}
          </SettingsGroup>
        </>
      ) : null}

      {profile.status === 'ready' ? (
        <>
          <SettingsGroup
            title="Who sees your data"
            footer="Each provider receives only what it needs for its part of your care, such as your name, address and the test ordered."
          >
            <SettingsRow icon={Users} label="Your HELIXA care team" detail="Authorised doctors, practitioners and the Concierge Desk. Every view of your record is logged." />
            {profile.data.sharing.map((provider) => (
              <SettingsRow
                key={provider.id}
                icon={Building2}
                label={provider.name}
                detail={[provider.role, provider.since ? `since ${formatDate(provider.since)}` : null].filter(Boolean).join(' · ')}
              />
            ))}
          </SettingsGroup>

          <SettingsGroup
            title="Your data"
            footer="A copy of the information HELIXA holds about you: your details, consents, assessment, orders, results, consultations and ring data."
          >
            <SettingsRow
              icon={Download}
              label={exportPending ? 'Copy of your data requested' : 'Request a copy of your data'}
              detail={
                exportPending && exportRequest
                  ? `Requested ${formatDate(exportRequest.requestedAt)}. The Concierge Desk will send it securely within one month, usually much sooner.`
                  : null
              }
              onPress={exportPending ? undefined : askForExport}
              right={busy === 'export' ? <Text style={styles.muted}>Sending…</Text> : undefined}
            />
          </SettingsGroup>
        </>
      ) : null}
    </SubScreen>
  )
}

const styles = StyleSheet.create({
  stack: {
    gap: space[3],
  },
  self: {
    alignSelf: 'flex-start',
  },
  consent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingVertical: space[3],
    paddingHorizontal: space[4],
  },
  consentText: {
    flex: 1,
    gap: 2,
  },
  consentTitle: {
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 20,
    color: colors.text,
  },
  consentDetail: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textMuted,
  },
  consentOutdated: {
    color: colors.pending,
  },
  review: {
    gap: space[2],
    padding: space[4],
    borderRadius: radius.lg,
    backgroundColor: colors.pendingBg,
  },
  reviewTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.md,
    color: colors.text,
  },
  reviewText: {
    marginBottom: space[1],
    fontFamily: fonts.sans,
    fontSize: text.sm - 1,
    lineHeight: 19,
    color: colors.textSecondary,
  },
  muted: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textMuted,
  },
})
