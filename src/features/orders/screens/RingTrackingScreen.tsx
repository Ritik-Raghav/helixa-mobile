import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Linking, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'
import { ArrowLeft, ExternalLink, Link2, MessageSquare, Pencil, RotateCcw, Watch } from 'lucide-react-native'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { FadeIn } from '../../../components/ui/FadeIn'
import { SkeletonCard } from '../../../components/ui/SkeletonCard'
import { ApiError } from '../../../lib/api/client'
import type { RootScreenProps } from '../../../navigation/types'
import { colors, fonts, radius, shadow, space, text } from '../../../theme/tokens'
import { type } from '../../../theme/typography'
import { AppShell } from '../../app/components/AppShell'
import { StatusChip } from '../../dashboard/components/StatusCard'
import { ringCopy } from '../../dashboard/model/statusCopy'
import { COUNTRY_OPTIONS } from '../../onboarding/account/model/countries'
import { AddressFields, type AddressFieldsHandle } from '../../onboarding/diagnostics/components/AddressFields'
import {
  addressLine,
  initialAddress,
  SERVER_ADDRESS_FIELDS,
  toAddressPayload,
  validateAddress,
  type AddressErrors,
  type AddressField,
  type AddressValues,
} from '../../onboarding/diagnostics/model/addressForm'
import { changeRingAddress, changeRingSize, getRingTracking } from '../api/ordersApi'
import { TrackingTimeline } from '../components/TrackingTimeline'
import { formatDate } from '../model/format'
import { RING_CURRENT_TEXT } from '../model/orderCopy'
import type { RingTracking } from '../model/types'

type State = { status: 'loading' } | { status: 'not-found' } | { status: 'error'; message: string } | { status: 'ready'; data: RingTracking }

const COUNTRIES = COUNTRY_OPTIONS.map((option) => option.value)

const describe = (failure: unknown, what: string) => {
  if (failure instanceof ApiError && failure.kind !== 'http') return "We couldn't reach HELIXA. Please check your connection and try again."
  if (failure instanceof ApiError && failure.status && failure.status < 500 && failure.code !== 'VALIDATION_ERROR') return failure.message
  return `We couldn't save your ${what}. Please try again.`
}

const dispatched = (failure: unknown) => failure instanceof ApiError && failure.code === 'RING_ALREADY_DISPATCHED'

/** G19: where the ring has reached, its size and delivery address (changeable until dispatch). Pull down to refresh. */
export function RingTrackingScreen({ navigation, route }: RootScreenProps<'RingTracking'>) {
  const { orderId } = route.params
  const [state, setState] = useState<State>({ status: 'loading' })
  const [refreshing, setRefreshing] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      setState({ status: 'ready', data: await getRingTracking(orderId) })
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 404) return setState({ status: 'not-found' })
      const message =
        failure instanceof ApiError && failure.kind !== 'http' ? "We couldn't reach HELIXA. Please check your connection." : "We couldn't load your ring order."
      setState((current) => (current.status === 'ready' ? current : { status: 'error', message }))
    }
  }, [orderId])

  useEffect(() => {
    load()
  }, [load])

  const refresh = async () => {
    setRefreshing(true)
    await load()
    setRefreshing(false)
  }

  const back = () => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Orders'))

  return (
    <AppShell active="orders">
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.teal]} tintColor={colors.teal} progressBackgroundColor={colors.surface} />}
      >
        <Pressable accessibilityRole="button" onPress={back} hitSlop={8} style={styles.back}>
          <ArrowLeft size={16} color={colors.teal} />
          <Text style={styles.backText}>Orders</Text>
        </Pressable>

        {state.status === 'loading' ? <SkeletonCard label="Loading your ring order" /> : null}
        {state.status === 'not-found' || state.status === 'error' ? (
          <View style={styles.stack}>
            <Alert tone="error">{state.status === 'not-found' ? "We couldn't find that order." : state.message}</Alert>
            {state.status === 'error' ? (
              <Button
                variant="secondary"
                onPress={() => {
                  setState({ status: 'loading' })
                  load()
                }}
                iconEnd={<RotateCcw size={15} color={colors.teal} />}
                style={styles.self}
              >
                Try again
              </Button>
            ) : null}
          </View>
        ) : null}

        {state.status === 'ready' ? (
          <Tracking
            data={state.data}
            notice={notice}
            onChanged={(next, message) => {
              setState({ status: 'ready', data: next })
              setNotice(message)
            }}
            onDispatchedMeanwhile={(message) => {
              setNotice(message)
              load()
            }}
            onClearNotice={() => setNotice(null)}
            onContact={() => navigation.navigate('NewMessage', { topic: 'GENERAL' })}
            onRing={() => navigation.navigate('Section', { key: 'ring' })}
          />
        ) : null}
      </ScrollView>
    </AppShell>
  )
}

interface TrackingProps {
  data: RingTracking
  notice: string | null
  onChanged: (next: RingTracking, notice: string) => void
  onDispatchedMeanwhile: (message: string) => void
  onClearNotice: () => void
  onContact: () => void
  onRing: () => void
}

function Tracking({ data, notice, onChanged, onDispatchedMeanwhile, onClearNotice, onContact, onRing }: TrackingProps) {
  const { order, canChange } = data
  const copy = ringCopy({ status: order.status, size: order.size, sizingKit: order.sizingKit })
  const shipment = order.shipment
  const delivered = order.status === 'delivered' || order.status === 'connected'
  const [editing, setEditing] = useState<'size' | 'address' | null>(null)

  const start = (kind: 'size' | 'address') => {
    onClearNotice()
    setEditing(kind)
  }

  return (
    <>
      <FadeIn style={styles.header}>
        <View style={styles.eyebrowRow}>
          <Watch size={14} color={colors.goldHover} strokeWidth={1.8} />
          <Text style={type.eyebrow}>Monitoring ring</Text>
        </View>
        <Text style={type.title} accessibilityRole="header">
          {order.title}
        </Text>
        <StatusChip tone={copy.tone} label={copy.chip} />
        <Text style={type.description}>{copy.text}</Text>
      </FadeIn>

      {data.issue ? (
        <Alert tone={data.issue.status === 'returned' ? 'error' : 'info'}>
          {`${data.issue.status === 'returned' ? 'Your ring was returned to us. The HELIXA team will be in touch to arrange delivery again.' : 'The HELIXA team is preparing a replacement ring for you.'}${data.issue.note ? ` ${data.issue.note}` : ''}`}
        </Alert>
      ) : null}
      {notice ? <Alert tone="info">{notice}</Alert> : null}

      <FadeIn delay={60} style={[styles.card, shadow.card, styles.accent]}>
        <Text style={styles.cardTitle}>Progress</Text>
        <TrackingTimeline steps={data.timeline} currentText={RING_CURRENT_TEXT} />
      </FadeIn>

      <FadeIn delay={100} style={[styles.card, shadow.card]}>
        <Text style={styles.cardTitle}>Order details</Text>
        <View style={styles.details}>
          <Detail label="Reference" value={order.reference} />
          {order.provider ? <Detail label="Provided by" value={order.provider} /> : null}
          {order.orderedAt ? <Detail label="Ordered" value={formatDate(order.orderedAt)} /> : null}
          <Detail label="Size" value={order.size ? String(order.size) : order.sizingKit ? 'Sizing kit first' : 'Not chosen yet'} />
          {shipment ? <Detail label="Courier" value={shipment.trackingNumber ? `${shipment.courier} · ${shipment.trackingNumber}` : shipment.courier} /> : null}
          {shipment?.deliveredAt ? (
            <Detail label="Delivered" value={formatDate(shipment.deliveredAt)} />
          ) : shipment?.expectedAt ? (
            <Detail label="Expected" value={formatDate(shipment.expectedAt)} />
          ) : null}
        </View>
        <View style={styles.actions}>
          {shipment?.trackingUrl && !delivered ? (
            <Button variant="secondary" onPress={() => Linking.openURL(shipment.trackingUrl!).catch(() => undefined)} iconEnd={<ExternalLink size={15} color={colors.teal} />}>
              Track parcel
            </Button>
          ) : null}
          <Button onPress={onRing} disabled={!delivered} iconEnd={<Link2 size={15} color={colors.textOnTeal} />}>
            {order.status === 'connected' ? 'Open ring' : 'Connect your ring'}
          </Button>
          <Button variant="ghost" onPress={onContact} iconEnd={<MessageSquare size={15} color={colors.teal} />}>
            {order.status === 'dispatched' ? 'Report a delivery problem' : 'Contact support'}
          </Button>
        </View>
        {!delivered ? <Text style={type.finePrint}>You can connect your ring once it has arrived.</Text> : null}
      </FadeIn>

      <FadeIn delay={140} style={[styles.card, styles.ivory]}>
        <View style={styles.cardHead}>
          <Text style={styles.cardTitle}>Ring size</Text>
          {canChange && editing !== 'size' ? <EditButton label="Change size" onPress={() => start('size')} /> : null}
        </View>
        {editing === 'size' ? (
          <SizeEditor
            data={data}
            onCancel={() => setEditing(null)}
            onSaved={(next) => {
              setEditing(null)
              onChanged(next, 'Your new ring size is saved.')
            }}
            onDispatched={(message) => {
              setEditing(null)
              onDispatchedMeanwhile(message)
            }}
          />
        ) : (
          <Text style={styles.text}>
            {order.size
              ? `Size ${order.size}.`
              : order.sizingKit
                ? 'A sizing kit comes first. Once you know your size, choose it here and we will send your ring.'
                : 'No size chosen yet.'}{' '}
            {canChange ? 'You can change it until your ring is dispatched.' : 'Your ring has been dispatched, so the size is fixed.'}
          </Text>
        )}
      </FadeIn>

      <FadeIn delay={180} style={[styles.card, shadow.card]}>
        <View style={styles.cardHead}>
          <Text style={styles.cardTitle}>Delivery address</Text>
          {canChange && editing !== 'address' ? <EditButton label="Change address" onPress={() => start('address')} /> : null}
        </View>
        {editing === 'address' ? (
          <AddressEditor
            data={data}
            onCancel={() => setEditing(null)}
            onSaved={(next) => {
              setEditing(null)
              onChanged(next, 'Your new delivery address is saved.')
            }}
            onDispatched={(message) => {
              setEditing(null)
              onDispatchedMeanwhile(message)
            }}
          />
        ) : (
          <>
            <Text style={styles.address}>{order.address ? addressLine(order.address) : 'No delivery address yet.'}</Text>
            {order.address?.accessNotes ? <Text style={styles.notes}>{order.address.accessNotes}</Text> : null}
            <Text style={type.finePrint}>
              {canChange ? 'You can change it until your ring is dispatched.' : 'Your ring is on its way, so the address is fixed. Contact support if it needs to change.'}
            </Text>
          </>
        )}
      </FadeIn>
    </>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detail}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  )
}

function EditButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} hitSlop={6} style={styles.edit}>
      <Pencil size={13} color={colors.teal} />
      <Text style={styles.editText}>{label}</Text>
    </Pressable>
  )
}

interface EditorProps {
  data: RingTracking
  onCancel: () => void
  onSaved: (next: RingTracking) => void
  onDispatched: (message: string) => void
}

function SizeEditor({ data, onCancel, onSaved, onDispatched }: EditorProps) {
  const [size, setSize] = useState<number | null>(data.order.size)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const save = async () => {
    if (!size) return setError('Please choose a size.')
    setSaving(true)
    setError(null)
    try {
      onSaved(await changeRingSize(data.order.id, size))
    } catch (failure) {
      if (dispatched(failure)) return onDispatched((failure as ApiError).message)
      setError(describe(failure, 'ring size'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <View style={styles.editor}>
      <View style={styles.sizes} accessibilityRole="radiogroup">
        {data.sizes.map((option) => {
          const active = option === size
          return (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`Size ${option}`}
              onPress={() => setSize(option)}
              style={[styles.size, active && styles.sizeActive]}
            >
              <Text style={[styles.sizeText, active && styles.sizeTextActive]}>{option}</Text>
            </Pressable>
          )
        })}
      </View>
      {error ? <Alert tone="error">{error}</Alert> : null}
      <View style={styles.editorActions}>
        <Button onPress={save} loading={saving} disabled={!size || size === data.order.size}>
          Save size
        </Button>
        <Button variant="ghost" onPress={onCancel} disabled={saving}>
          Cancel
        </Button>
      </View>
    </View>
  )
}

function AddressEditor({ data, onCancel, onSaved, onDispatched }: EditorProps) {
  const [values, setValues] = useState<AddressValues>(() => initialAddress(data.order.address, 'GB', COUNTRIES))
  const [errors, setErrors] = useState<AddressErrors>({})
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fields = useRef<AddressFieldsHandle>(null)

  const change = (field: AddressField, value: string) => {
    const next = { ...values, [field]: value }
    setValues(next)
    if (submitted) setErrors(validateAddress(next))
  }

  const save = async () => {
    setSubmitted(true)
    const found = validateAddress(values)
    setErrors(found)
    if (Object.keys(found).length) {
      fields.current?.focusFirstError(found)
      return
    }
    setSaving(true)
    setError(null)
    try {
      onSaved(await changeRingAddress(data.order.id, toAddressPayload(values)))
    } catch (failure) {
      if (dispatched(failure)) return onDispatched((failure as ApiError).message)
      const field = failure instanceof ApiError && failure.field ? SERVER_ADDRESS_FIELDS[failure.field] : undefined
      if (field) setErrors({ [field]: (failure as ApiError).message })
      else setError(describe(failure, 'address'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <View style={styles.editor}>
      <AddressFields
        ref={fields}
        values={values}
        errors={errors}
        onChange={change}
        countryOptions={COUNTRY_OPTIONS}
        notesLabel="Delivery notes"
        notesPlaceholder="e.g. Leave with the concierge on the ground floor"
      />
      {error ? <Alert tone="error">{error}</Alert> : null}
      <View style={styles.editorActions}>
        <Button onPress={save} loading={saving}>
          Save address
        </Button>
        <Button variant="ghost" onPress={onCancel} disabled={saving}>
          Cancel
        </Button>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  content: {
    gap: space[4],
    paddingHorizontal: space[4],
    paddingTop: space[5],
    paddingBottom: space[10],
  },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space[1],
    minHeight: 44,
  },
  backText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.teal,
  },
  stack: {
    gap: space[4],
  },
  self: {
    alignSelf: 'flex-start',
  },
  header: {
    gap: space[2],
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  card: {
    gap: space[4],
    padding: space[5],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  accent: {
    borderTopWidth: 2,
    borderTopColor: colors.goldLight,
  },
  ivory: {
    backgroundColor: colors.ivorySoft,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
  },
  cardTitle: {
    fontFamily: fonts.serif,
    fontSize: 23,
    lineHeight: 29,
    color: colors.teal,
  },
  details: {
    gap: space[3],
  },
  detail: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: space[4],
  },
  detailLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xxs,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  detailValue: {
    flexShrink: 1,
    textAlign: 'right',
    fontFamily: fonts.sansMedium,
    fontSize: text.sm,
    color: colors.text,
  },
  actions: {
    gap: space[2],
    paddingTop: space[4],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  text: {
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 21,
    color: colors.textSecondary,
  },
  edit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
    minHeight: 40,
  },
  editText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xs,
    color: colors.teal,
  },
  address: {
    fontFamily: fonts.sansMedium,
    fontSize: text.md,
    lineHeight: 23,
    color: colors.text,
  },
  notes: {
    paddingLeft: space[3],
    borderLeftWidth: 2,
    borderLeftColor: colors.goldLight,
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  editor: {
    gap: space[4],
  },
  sizes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space[2],
  },
  size: {
    width: 64,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  sizeActive: {
    borderColor: colors.teal,
    backgroundColor: colors.teal,
  },
  sizeText: {
    fontFamily: fonts.serif,
    fontSize: 22,
    color: colors.teal,
  },
  sizeTextActive: {
    color: colors.textOnTeal,
  },
  editorActions: {
    gap: space[2],
  },
})
