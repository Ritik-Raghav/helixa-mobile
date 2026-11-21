import React, { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { ApiError } from '../../../lib/api/client'
import { colors, fonts, radius, space, text } from '../../../theme/tokens'
import { routeLabel } from '../../app/config/navigation'
import { requestRouteChange, withdrawRouteChange } from '../api/profileApi'
import { FormField, FormGroup, FormNotes } from '../../../components/ui/form'
import { SubScreen } from '../components/SubScreen'
import { formatDate } from '../model/format'
import { setProfile, useProfile } from '../state/profileStore'

/** G47 route: the current route and a request to change it, which the HELIXA team reviews. */
export function RouteChangeScreen() {
  const { state } = useProfile()
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (state.status !== 'ready') return <SubScreen title="Your route">{null}</SubScreen>
  const { route } = state.data
  const other = route.current === 'voyage' ? 'non-voyage' : 'voyage'
  const request = route.request
  const pending = request?.status === 'requested' || request?.status === 'pending_approval'

  const act = async (action: () => Promise<void>, failure: string) => {
    setBusy(true)
    setError(null)
    try {
      await action()
    } catch (problem) {
      setError(problem instanceof ApiError && problem.status === 409 ? problem.message : failure)
    } finally {
      setBusy(false)
    }
  }

  return (
    <SubScreen title="Your route">
      <FormGroup footer="Your route is an administrative choice, not a medical decision. You can ask to change it at any time.">
        <FormField label="Current route" value={routeLabel(route.current) ?? 'Not chosen yet'} readOnly />
      </FormGroup>

      {error ? <Alert tone="error">{error}</Alert> : null}

      {pending && request ? (
        <View style={styles.pending}>
          <Text style={styles.pendingTitle}>{`Change to ${routeLabel(request.toRoute)} requested`}</Text>
          <Text style={styles.text}>{`Requested ${formatDate(request.requestedAt)}. The HELIXA team will be in touch to confirm.`}</Text>
          {request.status === 'requested' ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => act(async () => setProfile(await withdrawRouteChange()), "We couldn't withdraw the request. Please try again.")}
              disabled={busy}
              hitSlop={8}
            >
              <Text style={styles.link}>{busy ? 'Withdrawing…' : 'Withdraw this request'}</Text>
            </Pressable>
          ) : null}
        </View>
      ) : route.current ? (
        <>
          <FormGroup footer="The HELIXA team reviews the request and confirms the change with you.">
            <FormNotes label="Reason (optional)" value={reason} onChangeText={setReason} maxLength={500} placeholder="Anything the team should know" />
          </FormGroup>
          <Button onPress={() => act(async () => setProfile(await requestRouteChange(reason.trim() || undefined)), "We couldn't send your request. Please try again.")} loading={busy}>
            {`Ask to change to ${routeLabel(other)}`}
          </Button>
        </>
      ) : null}
    </SubScreen>
  )
}

const styles = StyleSheet.create({
  text: {
    fontFamily: fonts.sans,
    fontSize: text.sm - 1,
    lineHeight: 19,
    color: colors.textSecondary,
  },
  pending: {
    gap: space[2],
    padding: space[4],
    borderRadius: radius.lg,
    backgroundColor: colors.pendingBg,
  },
  pendingTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.md,
    color: colors.text,
  },
  link: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.teal,
    textDecorationLine: 'underline',
  },
})
