import React, { useCallback, useEffect, useState } from 'react'
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  ClipboardCheck,
  FileText,
  Leaf,
  ListChecks,
  MessageSquare,
  Pill,
  RotateCcw,
  Sparkles,
  Sprout,
  Target,
  Utensils,
  Video,
} from 'lucide-react-native'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { FadeIn } from '../../../components/ui/FadeIn'
import { SkeletonCard } from '../../../components/ui/SkeletonCard'
import { ApiError } from '../../../lib/api/client'
import type { RootScreenProps } from '../../../navigation/types'
import { colors, fonts, radius, space, text } from '../../../theme/tokens'
import { AppShell } from '../../app/components/AppShell'
import { inRow, StatusChip } from '../../dashboard/components/StatusCard'
import { getProgramme } from '../api/programmesApi'
import { ContentCard, contentStyles as c } from '../components/ContentCard'
import { PractitionerAvatar } from '../components/PractitionerAvatar'
import { CONSULTATION_STATUS, formatDate, formatDayTime, lookFromSlug, ORDER_STATUS, PLAN_STATUS, PROGRAMME_STATUS } from '../model/content'
import type { ProgrammeDetail } from '../model/types'

type State = { status: 'loading' } | { status: 'error'; message: string; notFound: boolean } | { status: 'ready'; data: ProgrammeDetail }

function Bullets({ items }: { items: string[] }) {
  return (
    <View style={c.list}>
      {items.map((item) => (
        <View key={item} style={c.bulletRow}>
          <View style={c.bullet} />
          <Text style={[c.text, styles.flex]}>{item}</Text>
        </View>
      ))}
    </View>
  )
}

/** G31 Cellular Advantage™ and G32 Sacred Vitality™: approved content only (BR-04, BR-05). */
export function ProgrammeScreen({ navigation, route }: RootScreenProps<'Programme'>) {
  const { slug } = route.params
  const look = lookFromSlug(slug)
  const [state, setState] = useState<State>({ status: 'loading' })
  const [refreshing, setRefreshing] = useState(false)

  const load = useCallback(async () => {
    try {
      setState({ status: 'ready', data: await getProgramme(slug) })
    } catch (failure) {
      const notFound = failure instanceof ApiError && failure.status === 404
      const message = notFound
        ? "We couldn't find that programme."
        : failure instanceof ApiError && failure.kind !== 'http'
          ? "We couldn't reach HELIXA. Please check your connection."
          : "We couldn't load your programme."
      setState((current) => (current.status === 'ready' ? current : { status: 'error', message, notFound }))
    }
  }, [slug])

  useEffect(() => {
    load()
  }, [load])

  const refresh = async () => {
    setRefreshing(true)
    await load()
    setRefreshing(false)
  }

  const back = () => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Programmes'))

  return (
    <AppShell active="programmes">
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.teal]} tintColor={colors.teal} progressBackgroundColor={colors.surface} />}
      >
        <Pressable accessibilityRole="button" onPress={back} hitSlop={8} style={styles.back}>
          <ArrowLeft size={16} color={colors.teal} />
          <Text style={styles.backText}>Programmes</Text>
        </Pressable>

        {state.status === 'loading' ? <SkeletonCard label={`Loading ${look.title}`} /> : null}
        {state.status === 'error' ? (
          <View style={styles.stack}>
            <Alert tone="error">{state.message}</Alert>
            {!state.notFound ? (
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
          <Detail
            data={state.data}
            onPlan={() => navigation.navigate('Plan')}
            onReport={(reportId) => navigation.navigate('Report', { reportId })}
            onConsultation={(id) => (id ? navigation.navigate('Consultation', { id }) : navigation.navigate('BookConsultation', { programme: state.data.type }))}
            onMessages={() =>
              navigation.navigate('NewMessage', {
                topic: state.data.type === 'CELLULAR_ADVANTAGE' ? 'MEDICAL_DOCTOR' : 'AYURVEDIC_PRACTITIONER',
              })
            }
          />
        ) : null}
      </ScrollView>
    </AppShell>
  )
}

interface DetailProps {
  data: ProgrammeDetail
  onPlan: () => void
  onReport: (reportId: string) => void
  onConsultation: (id: string | null) => void
  onMessages: () => void
}

function Detail({ data, onPlan, onReport, onConsultation, onMessages }: DetailProps) {
  const look = lookFromSlug(data.slug)
  const status = PROGRAMME_STATUS[data.status] ?? PROGRAMME_STATUS.awaiting_review
  const approved = data.approved
  const medical = data.type === 'CELLULAR_ADVANTAGE'
  const Icon = look.icon

  return (
    <>
      <FadeIn style={[styles.band, { backgroundColor: look.tint, borderColor: look.border }]}>
        <View style={styles.bandTop}>
          <View style={[styles.bandIcon, { borderColor: look.accent }]}>
            <Icon size={22} color={look.ink} strokeWidth={1.5} />
          </View>
          <StatusChip tone={status.tone} label={status.label} style={inRow} />
        </View>
        <Text style={[styles.eyebrow, { color: look.ink }]}>{look.practitionerType}</Text>
        <Text style={styles.title} accessibilityRole="header">
          {look.title}
        </Text>
        <Text style={styles.intro}>{look.intro}</Text>
        <View style={styles.person}>
          {data.practitioner ? (
            <>
              <PractitionerAvatar photoUrl={data.practitioner.photoUrl} size={44} />
              <View style={styles.flex}>
                <Text style={styles.personName}>{data.practitioner.name}</Text>
                <Text style={styles.personRole}>{data.practitioner.title ?? look.practitionerType}</Text>
              </View>
            </>
          ) : (
            <Text style={styles.personRole}>{medical ? 'Your HELIXA doctor' : 'Your Ayurvedic practitioner'} is assigned at your first consultation.</Text>
          )}
        </View>
        <View style={styles.actions}>
          <Button
            onPress={() => onConsultation(data.nextConsultation?.id ?? null)}
            iconEnd={data.nextConsultation ? <CalendarClock size={15} color={colors.textOnTeal} /> : <Video size={15} color={colors.textOnTeal} />}
          >
            {data.nextConsultation ? `Consultation ${formatDayTime(data.nextConsultation.startsAt)}` : 'Book a consultation'}
          </Button>
          <Button variant="secondary" onPress={onMessages} iconEnd={<MessageSquare size={15} color={colors.teal} />}>
            {`Message your ${medical ? 'doctor' : 'practitioner'}`}
          </Button>
        </View>
      </FadeIn>

      {!approved ? (
        <ContentCard title="Your programme is being prepared" icon={Sparkles} tone="ivory">
          <Text style={c.text}>{status.text}</Text>
          {['Your results arrive and are reviewed by your HELIXA professional.', 'You meet them in a private video consultation.', 'Your approved findings and recommendations appear here.'].map(
            (step, index) => (
              <View key={step} style={styles.step}>
                <Text style={styles.stepNumber}>{index + 1}</Text>
                <Text style={[c.text, styles.flex]}>{step}</Text>
              </View>
            ),
          )}
        </ContentCard>
      ) : null}

      {approved?.summary ? (
        <ContentCard title="Summary" icon={Sparkles}>
          <Text style={styles.summary}>{approved.summary}</Text>
        </ContentCard>
      ) : null}

      {approved?.findings.length ? (
        <ContentCard title="Verified findings" icon={ClipboardCheck}>
          <View style={c.list}>
            {approved.findings.map((finding) => (
              <View key={finding.title} style={c.item}>
                <Text style={c.itemTitle}>{finding.title}</Text>
                {finding.detail ? <Text style={c.text}>{finding.detail}</Text> : null}
                {finding.source ? (
                  finding.source.reportId ? (
                    <Pressable accessibilityRole="link" onPress={() => onReport(finding.source!.reportId!)} hitSlop={6} style={styles.sourceLink}>
                      <FileText size={13} color={colors.teal} />
                      <Text style={styles.sourceText}>{finding.source.label}</Text>
                    </Pressable>
                  ) : (
                    <Text style={c.fine}>Source: {finding.source.label}</Text>
                  )
                ) : null}
              </View>
            ))}
          </View>
        </ContentCard>
      ) : null}

      {approved?.recommendations.length ? (
        <ContentCard title="Recommendations" icon={ListChecks}>
          <View style={c.list}>
            {approved.recommendations.map((item, index) => (
              <View key={item.title} style={styles.step}>
                <Text style={styles.stepNumber}>{index + 1}</Text>
                <View style={[c.item, styles.flex]}>
                  <Text style={c.itemTitle}>{item.title}</Text>
                  {item.detail ? <Text style={c.text}>{item.detail}</Text> : null}
                </View>
              </View>
            ))}
          </View>
        </ContentCard>
      ) : null}

      {approved?.assessment ? (
        <ContentCard title="Ayurvedic assessment" icon={Leaf}>
          {approved.assessment.constitution ? (
            <View style={c.factRow}>
              <Text style={c.factLabel}>Constitution</Text>
              <Text style={c.factValue}>{approved.assessment.constitution}</Text>
            </View>
          ) : null}
          {approved.assessment.context ? <Text style={c.text}>{approved.assessment.context}</Text> : null}
        </ContentCard>
      ) : null}

      {approved?.therapies.length ? (
        <ContentCard title="Therapies" icon={Sprout}>
          <View style={c.list}>
            {approved.therapies.map((therapy) => (
              <View key={therapy.name} style={c.item}>
                <Text style={c.itemTitle}>{therapy.name}</Text>
                {therapy.detail ? <Text style={c.text}>{therapy.detail}</Text> : null}
              </View>
            ))}
          </View>
        </ContentCard>
      ) : null}

      {approved && (approved.nutrition.length || approved.lifestyle.length) ? (
        <ContentCard title="Nutrition and lifestyle" icon={Utensils}>
          {approved.nutrition.length ? (
            <View style={styles.group}>
              <Text style={styles.groupLabel}>Nutrition</Text>
              <Bullets items={approved.nutrition} />
            </View>
          ) : null}
          {approved.lifestyle.length ? (
            <View style={styles.group}>
              <Text style={styles.groupLabel}>Daily routine</Text>
              <Bullets items={approved.lifestyle} />
            </View>
          ) : null}
        </ContentCard>
      ) : null}

      {approved?.monitoring.length ? (
        <ContentCard title="Monitoring plan" icon={CalendarClock}>
          <View style={c.list}>
            {approved.monitoring.map((item) => (
              <View key={item.what} style={c.factRow}>
                <Text style={c.factLabel}>{item.what}</Text>
                <Text style={c.factValue}>{item.frequency ?? 'As advised'}</Text>
              </View>
            ))}
          </View>
        </ContentCard>
      ) : null}

      <ContentCard title="Focus areas" icon={Target} tone="ivory">
        <View style={styles.goals}>
          {data.goals.map((goal) => (
            <View key={goal} style={[styles.goal, { backgroundColor: look.tint, borderColor: look.border }]}>
              <Text style={[styles.goalText, { color: look.ink }]}>{goal}</Text>
            </View>
          ))}
        </View>
      </ContentCard>

      <ContentCard title={medical ? 'Medication' : 'Formulation'} icon={medical ? Pill : Leaf}>
        {medical ? (
          data.prescriptions.length ? (
            <View style={c.list}>
              {data.prescriptions.map((prescription) => (
                <View key={prescription.id} style={c.item}>
                  <Text style={c.itemTitle}>Prescription issued: {prescription.medicines.join(', ')}</Text>
                  <Text style={c.text}>
                    {prescription.prescriber} · {formatDate(prescription.issuedAt)} · {ORDER_STATUS[prescription.status] ?? 'In progress'}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={c.text}>No medication prescribed.</Text>
          )
        ) : data.formulations.length ? (
          <View style={c.list}>
            {data.formulations.map((formulation) => (
              <View key={formulation.id} style={c.item}>
                <Text style={c.itemTitle}>Formulation approved: {formulation.name}</Text>
                <Text style={c.text}>
                  {formulation.practitioner} · {formatDate(formulation.approvedAt)} · {ORDER_STATUS[formulation.status] ?? 'In progress'}
                </Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={c.text}>No formulation recommended.</Text>
        )}
        {(medical ? data.prescriptions.length : data.formulations.length) > 0 ? (
          <Text style={c.fine}>
            {medical ? 'Medication is' : 'Formulations are'} charged separately. The HELIXA team will guide you through payment and delivery.
          </Text>
        ) : null}
      </ContentCard>

      <ContentCard title="Consultations" icon={Video}>
        {data.consultations.length ? (
          <View style={c.list}>
            {data.consultations.map((consultation) => (
              <View key={consultation.id} style={styles.consultation}>
                <View style={[c.item, styles.flex]}>
                  <Text style={c.itemTitle}>{formatDayTime(consultation.startsAt)}</Text>
                  <Text style={c.text}>
                    {consultation.kind === 'FOLLOW_UP' ? 'Follow-up' : 'Initial'}
                    {consultation.practitionerName ? ` · ${consultation.practitionerName}` : ''}
                    {consultation.notesShared ? ' · Notes shared' : ''}
                  </Text>
                </View>
                <Text style={styles.consultationStatus}>{CONSULTATION_STATUS[consultation.status] ?? consultation.status}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={c.text}>No consultations yet.</Text>
        )}
      </ContentCard>

      <ContentCard title="Your plan" icon={ClipboardCheck} tone="ivory">
        {data.plan ? (
          <>
            <StatusChip tone={PLAN_STATUS[data.plan.status].tone} label={`${PLAN_STATUS[data.plan.status].label} · version ${data.plan.version}`} />
            {data.plan.section ? <Text style={c.text}>{data.plan.section}</Text> : null}
            <Button variant="secondary" onPress={onPlan} iconEnd={<ArrowRight size={15} color={colors.teal} />}>
              View my plan
            </Button>
          </>
        ) : (
          <Text style={c.text}>Your plan is prepared after your review and consultations.</Text>
        )}
        {data.nextReviewAt ? <Text style={c.fine}>Next review: {formatDate(data.nextReviewAt)}</Text> : null}
      </ContentCard>
    </>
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
  flex: {
    flex: 1,
  },
  band: {
    gap: space[2],
    padding: space[5],
    borderWidth: 1,
    borderRadius: radius.xl,
  },
  bandTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: space[2],
  },
  bandIcon: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 23,
    backgroundColor: colors.surface,
  },
  eyebrow: {
    fontFamily: fonts.sansBold,
    fontSize: text.xxs,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 34,
    lineHeight: 41,
    color: colors.teal,
  },
  intro: {
    fontFamily: fonts.sansLight,
    fontSize: text.sm,
    lineHeight: 21,
    color: colors.text,
  },
  person: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    marginTop: space[2],
  },
  personName: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.md,
    color: colors.text,
  },
  personRole: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  actions: {
    gap: space[2],
    marginTop: space[3],
  },
  step: {
    flexDirection: 'row',
    gap: space[3],
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderWidth: 1,
    borderColor: colors.goldLight,
    borderRadius: 12,
    textAlign: 'center',
    lineHeight: 22,
    fontFamily: fonts.serif,
    fontSize: 14,
    color: colors.goldHover,
  },
  summary: {
    fontFamily: fonts.serif,
    fontSize: 19,
    lineHeight: 27,
    color: colors.text,
  },
  sourceLink: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space[1],
    minHeight: 32,
  },
  sourceText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xs,
    color: colors.teal,
    textDecorationLine: 'underline',
    textDecorationColor: colors.gold,
  },
  group: {
    gap: space[2],
  },
  groupLabel: {
    fontFamily: fonts.sansBold,
    fontSize: text.xxs,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.goldHover,
  },
  goals: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space[2],
  },
  goal: {
    paddingHorizontal: space[3],
    paddingVertical: 5,
    borderWidth: 1,
    borderRadius: radius.pill,
  },
  goalText: {
    fontFamily: fonts.sansMedium,
    fontSize: text.xs,
  },
  consultation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
  },
  consultationStatus: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xs,
    color: colors.teal,
  },
})
