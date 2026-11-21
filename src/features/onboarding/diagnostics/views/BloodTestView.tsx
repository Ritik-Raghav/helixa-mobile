import React, { useEffect, useRef, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { ArrowRight, Check, CircleCheck, ClipboardList, FlaskConical, MapPin, PackageCheck } from 'lucide-react-native'
import { Alert } from '../../../../components/ui/Alert'
import { Button } from '../../../../components/ui/Button'
import { FadeIn } from '../../../../components/ui/FadeIn'
import { colors, fonts, radius, space, text } from '../../../../theme/tokens'
import { findCountry } from '../../account/model/countries'
import { saveBloodTestRequest } from '../api/diagnosticsApi'
import { AddressFields, type AddressFieldsHandle } from '../components/AddressFields'
import { BulletList, Disclosure, DispatchNote, FormPanel, IncludedCard, Journey } from '../components/Cards'
import { DiagnosticsFrame, type FrameScroll } from '../components/DiagnosticsFrame'
import type { DiagnosticStep } from '../components/SubStepRail'
import { VisitPreferences } from '../components/VisitPreferences'
import { initialAddress, SERVER_ADDRESS_FIELDS, toAddressPayload, validateAddress, type AddressErrors, type AddressField, type AddressValues } from '../model/addressForm'
import { COLLECTION_COPY, JOURNEY } from '../model/content'
import type { BloodTestRequest, BloodTestSetup } from '../model/types'
import { validateVisit, type VisitErrors, type VisitValues } from '../model/visit'
import { describeSaveError, serverField } from './shared'

const SERVER_VISIT_FIELDS: Record<string, keyof VisitValues> = {
  preferredWindow: 'preferredFrom',
  'preferredWindow.from': 'preferredFrom',
  'preferredWindow.to': 'preferredTo',
  preferredTimeSlot: 'preferredTimeSlot',
}

interface BloodTestViewProps {
  setup: BloodTestSetup
  inclusion: 'package' | 'membership'
  done: ReadonlySet<DiagnosticStep>
  onSelectStep: (step: DiagnosticStep) => void
  onSaved: (request: BloodTestRequest) => void
}

/** G07: the included blood test and where to send the kit (Diagnostics sub-step 1). */
export function BloodTestView({ setup, inclusion, done, onSelectStep, onSaved }: BloodTestViewProps) {
  const { test, request, defaults } = setup
  const copy = COLLECTION_COPY[test.collection]
  const homeVisit = test.collection === 'home_visit'
  const locked = Boolean(request && request.status !== 'draft')
  const outsideCoverage = !request && !test.countries.includes(defaults.countryCode)

  const [address, setAddress] = useState<AddressValues>(() => initialAddress(request?.address, defaults.countryCode, test.countries))
  const [visit, setVisit] = useState<VisitValues>(() => ({
    preferredFrom: request?.preferredWindow?.from ?? '',
    preferredTo: request?.preferredWindow?.to ?? '',
    preferredTimeSlot: request?.preferredTimeSlot ?? null,
  }))
  const [attempted, setAttempted] = useState(false)
  const [serverErrors, setServerErrors] = useState<AddressErrors & VisitErrors>({})
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const scrollRef = useRef<FrameScroll>(null)
  const fieldsRef = useRef<AddressFieldsHandle>(null)
  const panelTop = useRef(0)

  useEffect(() => {
    if (formError) scrollRef.current?.scrollToEnd({ animated: true })
  }, [formError])

  const localErrors = { ...validateAddress(address), ...(homeVisit ? validateVisit(visit) : {}) }
  const errors = attempted ? { ...localErrors, ...serverErrors } : serverErrors
  const countryOptions = test.countries.map((code) => ({ value: code, label: findCountry(code)?.name ?? code }))

  const changeAddress = (field: AddressField, value: string) => {
    setAddress((current) => ({ ...current, [field]: value }))
    setServerErrors(({ [field]: _removed, ...rest }) => rest)
    setFormError(null)
  }

  const changeVisit = (change: Partial<VisitValues>) => {
    setVisit((current) => ({ ...current, ...change }))
    setServerErrors((current) => {
      const next = { ...current }
      for (const key of Object.keys(change) as Array<keyof VisitValues>) delete next[key]
      return next
    })
  }

  const revealProblem = (problems: AddressErrors & VisitErrors) => {
    if (fieldsRef.current?.focusFirstError(problems)) return
    scrollRef.current?.scrollTo({ y: Math.max(0, panelTop.current - space[4]), animated: true })
  }

  const submit = async () => {
    if (locked) return onSaved(request as BloodTestRequest)
    setAttempted(true)
    if (Object.keys(localErrors).length) return revealProblem(localErrors)
    setSaving(true)
    setFormError(null)
    try {
      onSaved(
        await saveBloodTestRequest({
          address: toAddressPayload(address),
          preferredWindow: homeVisit ? { from: visit.preferredFrom, to: visit.preferredTo } : null,
          preferredTimeSlot: homeVisit ? visit.preferredTimeSlot : null,
        }),
      )
    } catch (failure) {
      setSaving(false)
      const field = serverField(failure)
      const target = field ? (SERVER_ADDRESS_FIELDS[field] ?? SERVER_VISIT_FIELDS[field]) : undefined
      if (target && failure instanceof Error) {
        const problem = { [target]: failure.message }
        setServerErrors(problem)
        revealProblem(problem)
      } else {
        setFormError(describeSaveError(failure, 'blood test details', ['BLOOD_TEST_ALREADY_REQUESTED', 'LAB_UNAVAILABLE']))
      }
    }
  }

  return (
    <DiagnosticsFrame
      ref={scrollRef}
      step="blood-test"
      done={done}
      onSelectStep={onSelectStep}
      title="Your blood test"
      description={`Included in your HELIXA ${inclusion}. ${copy.intro}`}
      progress={request ? 1 / 3 : 0.1}
      footerNote={request ? `Saved · Reference ${request.reference}` : 'Nothing is sent until your registration is complete.'}
      footerIcon={request ? <CircleCheck size={14} strokeWidth={1.8} color={colors.success} /> : <PackageCheck size={14} strokeWidth={1.8} color={colors.gold} />}
      footer={
        <Button onPress={submit} loading={saving} iconEnd={<ArrowRight size={16} color={colors.textOnTeal} />}>
          {locked ? 'Continue' : 'Confirm and continue'}
        </Button>
      }
    >
      <FadeIn delay={100}>
        <IncludedCard icon={FlaskConical} eyebrow="Laboratory blood test" title={test.name} inclusion={inclusion}>
          {test.summary ? <Text style={styles.summary}>{test.summary}</Text> : null}
          <View style={styles.measureHead}>
            <Text style={styles.measureTitle}>What we measure</Text>
            <Text style={styles.count}>{`${test.biomarkerCount} biomarkers`}</Text>
          </View>
          {test.biomarkerGroups.map((group) => (
            <View key={group.id} style={styles.group}>
              <View style={styles.tick}>
                <Check size={11} strokeWidth={2.6} color={colors.teal} />
              </View>
              <View style={styles.groupText}>
                <Text style={styles.groupLabel}>{group.label}</Text>
                <Text style={styles.groupList}>{group.biomarkers.map((b) => b.name).join(', ')}</Text>
              </View>
            </View>
          ))}
        </IncludedCard>
      </FadeIn>

      <FadeIn delay={160}>
        <Journey steps={JOURNEY[test.collection]} />
      </FadeIn>

      {test.preparation.length || test.medicalGuidance ? (
        <FadeIn delay={200}>
          <Disclosure icon={ClipboardList} title="Before your test" hint="Preparation advice from the laboratory, including fasting">
            {test.preparation.length ? <BulletList items={test.preparation} /> : null}
            {test.medicalGuidance ? (
              <View style={styles.guidance}>
                <Text style={styles.guidanceTitle}>Don't wait for your results if</Text>
                <Text style={styles.guidanceBody}>{test.medicalGuidance}</Text>
              </View>
            ) : null}
          </Disclosure>
        </FadeIn>
      ) : null}

      <View
        onLayout={(event) => {
          panelTop.current = event.nativeEvent.layout.y
        }}
      >
        <FadeIn delay={240}>
          <FormPanel icon={MapPin} title={copy.addressTitle} hint={copy.addressHint}>
            {outsideCoverage ? (
              <Alert>
                Home blood test kits are currently sent to addresses in the United Kingdom only. If you live elsewhere, please
                contact the Concierge Desk and we will arrange your blood test with you.
              </Alert>
            ) : null}
            <AddressFields
              ref={fieldsRef}
              values={address}
              errors={errors}
              onChange={changeAddress}
              countryOptions={countryOptions}
              notesLabel={copy.notesLabel}
              notesPlaceholder={copy.notesPlaceholder}
              editable={!locked}
            />
            {homeVisit ? <VisitPreferences values={visit} errors={errors} onChange={changeVisit} /> : null}
            <DispatchNote>
              The laboratory dispatches your kit once your registration is complete. You can follow every step from your HELIXA
              account.
            </DispatchNote>
          </FormPanel>
        </FadeIn>
      </View>

      {locked ? (
        <Alert>Your blood test has already been sent to the laboratory. To change the address, please contact the Concierge Desk.</Alert>
      ) : null}
      {formError ? <Alert tone="error">{formError}</Alert> : null}
    </DiagnosticsFrame>
  )
}

const styles = StyleSheet.create({
  summary: {
    fontFamily: fonts.sansLight,
    fontSize: text.sm,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  measureHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: space[2],
    paddingTop: space[4],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  measureTitle: {
    fontFamily: fonts.serif,
    fontSize: 20,
    color: colors.teal,
  },
  count: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xs,
    color: colors.goldHover,
  },
  group: {
    flexDirection: 'row',
    gap: space[3],
  },
  tick: {
    width: 20,
    height: 20,
    marginTop: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: colors.neutralBg,
  },
  groupText: {
    flex: 1,
    gap: 2,
  },
  groupLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.text,
  },
  groupList: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  guidance: {
    gap: space[1],
    padding: space[3],
    borderRadius: radius.md,
    backgroundColor: colors.urgentBg,
  },
  guidanceTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.urgent,
  },
  guidanceBody: {
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 20,
    color: colors.text,
  },
})
