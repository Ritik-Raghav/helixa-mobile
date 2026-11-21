import React, { useEffect, useRef, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { ArrowRight, CircleAlert, CircleCheck, Gem, PackageCheck, Ruler, ShieldAlert, Watch } from 'lucide-react-native'
import { Alert } from '../../../../components/ui/Alert'
import { Button } from '../../../../components/ui/Button'
import { FadeIn } from '../../../../components/ui/FadeIn'
import { colors, fonts, radius, space, text } from '../../../../theme/tokens'
import { COUNTRY_OPTIONS } from '../../account/model/countries'
import { saveRingOrder } from '../api/diagnosticsApi'
import { AddressFields, type AddressFieldsHandle } from '../components/AddressFields'
import { BulletList, Disclosure, DispatchNote, FormPanel, IncludedCard, Journey } from '../components/Cards'
import { DiagnosticsFrame, type FrameScroll } from '../components/DiagnosticsFrame'
import { SizeSelector, type SizeChoice } from '../components/SizeSelector'
import type { DiagnosticStep } from '../components/SubStepRail'
import { initialAddress, SERVER_ADDRESS_FIELDS, toAddressPayload, validateAddress, type AddressErrors, type AddressField, type AddressValues } from '../model/addressForm'
import { RING_JOURNEY, RING_MONITORS, RING_NAME, SIZING_TIPS } from '../model/content'
import type { RingOrder, RingSetup } from '../model/types'
import { describeSaveError, serverField } from './shared'

const DELIVERY_COUNTRIES = COUNTRY_OPTIONS.map((option) => option.value)
const SIZE_REQUIRED = 'Please choose your ring size, or ask for a sizing kit.'

interface RingViewProps {
  setup: RingSetup
  inclusion: 'package' | 'membership'
  done: ReadonlySet<DiagnosticStep>
  onSelectStep: (step: DiagnosticStep) => void
  onSaved: (order: RingOrder) => void
}

/** G09: ring size (or sizing kit) and delivery address (Diagnostics sub-step 2). */
export function RingView({ setup, inclusion, done, onSelectStep, onSaved }: RingViewProps) {
  const { order, defaults, sizes } = setup
  const locked = Boolean(order && order.status !== 'draft')
  const usingBloodTestAddress = !order && Boolean(defaults.address)

  const [size, setSize] = useState<SizeChoice | null>(() => (order ? (order.sizingKit ? 'kit' : order.size) : null))
  const [address, setAddress] = useState<AddressValues>(() => initialAddress(order?.address ?? defaults.address, defaults.countryCode, DELIVERY_COUNTRIES))
  const [attempted, setAttempted] = useState(false)
  const [serverErrors, setServerErrors] = useState<AddressErrors & { size?: string }>({})
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const scrollRef = useRef<FrameScroll>(null)
  const fieldsRef = useRef<AddressFieldsHandle>(null)
  const panelTop = useRef(0)

  useEffect(() => {
    if (formError) scrollRef.current?.scrollToEnd({ animated: true })
  }, [formError])

  const localErrors: AddressErrors & { size?: string } = { ...validateAddress(address), ...(size === null ? { size: SIZE_REQUIRED } : {}) }
  const errors = attempted ? { ...localErrors, ...serverErrors } : serverErrors

  const changeAddress = (field: AddressField, value: string) => {
    setAddress((current) => ({ ...current, [field]: value }))
    setServerErrors(({ [field]: _removed, ...rest }) => rest)
    setFormError(null)
  }

  const revealProblem = (problems: AddressErrors & { size?: string }) => {
    if (!problems.size && fieldsRef.current?.focusFirstError(problems)) return
    scrollRef.current?.scrollTo({ y: Math.max(0, panelTop.current - space[4]), animated: true })
  }

  const submit = async () => {
    if (locked) return onSaved(order as RingOrder)
    setAttempted(true)
    if (Object.keys(localErrors).length) return revealProblem(localErrors)
    setSaving(true)
    setFormError(null)
    try {
      onSaved(
        await saveRingOrder({
          size: typeof size === 'number' ? size : null,
          sizingKit: size === 'kit',
          address: toAddressPayload(address),
        }),
      )
    } catch (failure) {
      setSaving(false)
      const field = serverField(failure)
      const target = field === 'size' ? 'size' : field ? SERVER_ADDRESS_FIELDS[field] : undefined
      if (target && failure instanceof Error) {
        const problem = { [target]: failure.message }
        setServerErrors(problem)
        revealProblem(problem)
      } else {
        setFormError(describeSaveError(failure, 'ring order', ['RING_ALREADY_ORDERED', 'DELIVERY_REGION_UNSUPPORTED']))
      }
    }
  }

  return (
    <DiagnosticsFrame
      ref={scrollRef}
      step="ring"
      done={done}
      onSelectStep={onSelectStep}
      title="Your monitoring ring"
      description={`Included in your HELIXA ${inclusion}. Choose your size and where we should deliver it, and the HELIXA team will send it to you.`}
      progress={order ? 2 / 3 : 1 / 3}
      footerNote={order ? `Saved · Reference ${order.reference}` : 'Nothing is sent until your registration is complete.'}
      footerIcon={order ? <CircleCheck size={14} strokeWidth={1.8} color={colors.success} /> : <PackageCheck size={14} strokeWidth={1.8} color={colors.gold} />}
      footer={
        <View style={styles.actions}>
          <Button variant="ghost" onPress={() => onSelectStep('blood-test')} style={styles.back}>
            Back
          </Button>
          <Button onPress={submit} loading={saving} style={styles.continue} iconEnd={<ArrowRight size={16} color={colors.textOnTeal} />}>
            {locked ? 'Continue' : 'Confirm and continue'}
          </Button>
        </View>
      }
    >
      <FadeIn delay={100}>
        <IncludedCard icon={Watch} eyebrow="Health monitoring" title={RING_NAME} inclusion={inclusion}>
          <Text style={styles.body}>
            Worn day and night, the ring quietly follows how you sleep, move and recover. Your HELIXA professionals see these
            trends alongside your results, so your plan keeps pace with you between consultations.
          </Text>
          <Text style={styles.subTitle}>What it monitors</Text>
          {RING_MONITORS.map(({ icon: Icon, label, text: body }) => (
            <View key={label} style={styles.monitor}>
              <View style={styles.monitorIcon}>
                <Icon size={16} color={colors.teal} strokeWidth={1.6} />
              </View>
              <View style={styles.monitorText}>
                <Text style={styles.monitorLabel}>{label}</Text>
                <Text style={styles.monitorBody}>{body}</Text>
              </View>
            </View>
          ))}
          <View style={styles.note}>
            <ShieldAlert size={16} color={colors.textSecondary} strokeWidth={1.7} />
            <Text style={styles.noteText}>
              The ring is not an emergency-monitoring device. It does not diagnose conditions or change your treatment on its
              own. In an emergency, call your local emergency number.
            </Text>
          </View>
        </IncludedCard>
      </FadeIn>

      <FadeIn delay={160}>
        <Journey steps={RING_JOURNEY} />
      </FadeIn>

      <FadeIn delay={200}>
        <Disclosure icon={Ruler} title="Ring sizing guide" hint="How to choose a comfortable fit">
          <BulletList items={SIZING_TIPS} />
        </Disclosure>
      </FadeIn>

      <View
        onLayout={(event) => {
          panelTop.current = event.nativeEvent.layout.y
        }}
      >
        <FadeIn delay={240}>
          <FormPanel icon={Gem} title="Your ring" hint="Choose your size and where we should send it.">
            <View style={styles.block}>
              <Text style={styles.label}>Ring size</Text>
              <SizeSelector
                sizes={sizes}
                value={size}
                onChange={(next) => {
                  setSize(next)
                  setServerErrors(({ size: _removed, ...rest }) => rest)
                }}
                invalid={Boolean(errors.size)}
              />
              {errors.size ? (
                <View style={styles.error}>
                  <CircleAlert size={14} color={colors.urgent} />
                  <Text style={styles.errorText}>{errors.size}</Text>
                </View>
              ) : null}
            </View>
            <View style={styles.block}>
              <Text style={styles.blockTitle}>Delivery address</Text>
              {usingBloodTestAddress ? (
                <Text style={styles.hint}>We've used your blood test address. Change it if your ring should go elsewhere.</Text>
              ) : null}
              <AddressFields
                ref={fieldsRef}
                values={address}
                errors={errors}
                onChange={changeAddress}
                countryOptions={COUNTRY_OPTIONS}
                notesLabel="Delivery notes"
                notesPlaceholder="e.g. Leave with the concierge on the ground floor"
                editable={!locked}
              />
            </View>
            <DispatchNote>
              The HELIXA team dispatches your ring once your registration is complete. You can follow its delivery from your HELIXA
              account.
            </DispatchNote>
          </FormPanel>
        </FadeIn>
      </View>

      {locked ? <Alert>Your ring is already being prepared. To change the size or address, please contact the Concierge Desk.</Alert> : null}
      {formError ? <Alert tone="error">{formError}</Alert> : null}
    </DiagnosticsFrame>
  )
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    gap: space[3],
  },
  back: {
    flex: 0,
    paddingHorizontal: space[5],
  },
  continue: {
    flex: 1,
  },
  body: {
    fontFamily: fonts.sansLight,
    fontSize: text.sm,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  subTitle: {
    marginTop: space[2],
    paddingTop: space[4],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    fontFamily: fonts.serif,
    fontSize: 20,
    color: colors.teal,
  },
  monitor: {
    flexDirection: 'row',
    gap: space[3],
  },
  monitorIcon: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17,
    backgroundColor: colors.neutralBg,
  },
  monitorText: {
    flex: 1,
    gap: 1,
  },
  monitorLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.text,
  },
  monitorBody: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 17,
    color: colors.textSecondary,
  },
  note: {
    flexDirection: 'row',
    gap: space[2],
    marginTop: space[1],
    padding: space[3],
    borderRadius: radius.md,
    backgroundColor: colors.ivorySoft,
  },
  noteText: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  block: {
    gap: space[3],
  },
  label: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xxs,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.text,
  },
  blockTitle: {
    fontFamily: fonts.serif,
    fontSize: 20,
    color: colors.teal,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  error: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  errorText: {
    fontFamily: fonts.sansMedium,
    fontSize: text.xs,
    color: colors.urgent,
  },
})
