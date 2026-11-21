import React, { useEffect, useRef, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { ArrowRight, CircleAlert, CircleCheck, FileText, Lock, PencilLine, ShieldCheck } from 'lucide-react-native'
import { Alert } from '../../../../components/ui/Alert'
import { Button } from '../../../../components/ui/Button'
import { Checkbox } from '../../../../components/ui/Checkbox'
import { FadeIn } from '../../../../components/ui/FadeIn'
import { colors, fonts, radius, shadow, space, text } from '../../../../theme/tokens'
import { reviewSection, type SectionReview, type SectionStatus } from '../model/review'
import { triggeredSafetyRules } from '../model/safety'
import { answerableSections, DOCUMENTS_SECTION_ID, REVIEW_SECTION_ID } from '../model/sections'
import { useAssessment } from '../state/AssessmentContext'
import { AssessmentFrame, type FrameScroll } from './AssessmentFrame'
import { formatSize } from './DocumentUploader'
import { UrgentSafetyNotice } from './InfoBlocks'

const STATUS_LABEL: Record<SectionStatus, string> = {
  complete: 'Complete',
  'optional-complete': 'Complete',
  'optional-empty': 'Optional',
  missing: 'Needs answers',
  'not-started': 'Not started',
}

function SectionCard({ review, number, onEdit }: { review: SectionReview; number: number; onEdit: () => void }) {
  const { section, status, missing, highlights } = review
  const done = status === 'complete' || status === 'optional-complete'
  const warn = status === 'missing' || status === 'not-started'

  return (
    <View style={[styles.sectionCard, shadow.card]}>
      <View style={styles.sectionTop}>
        <Text style={styles.sectionNumber}>{String(number).padStart(2, '0')}</Text>
        <Text style={[styles.status, done && styles.statusDone, warn && styles.statusWarn]}>
          {status === 'missing' ? `${missing} ${missing === 1 ? 'answer' : 'answers'} needed` : STATUS_LABEL[status]}
        </Text>
      </View>
      <Text style={styles.sectionTitle}>{section.title}</Text>
      {section.sensitive ? (
        <View style={styles.private}>
          <Lock size={12} color={colors.textMuted} strokeWidth={2} />
          <Text style={styles.highlight}>Private section. Answers are not shown here.</Text>
        </View>
      ) : highlights.length ? (
        <Text style={styles.highlight} numberOfLines={2}>
          {highlights.join(' · ')}
        </Text>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Edit ${section.title}`}
        onPress={onEdit}
        hitSlop={8}
        style={styles.edit}
      >
        <PencilLine size={14} color={colors.gold} />
        <Text style={styles.editText}>{warn ? 'Complete now' : 'Edit'}</Text>
      </Pressable>
    </View>
  )
}

interface ReviewViewProps {
  onNavigate: (sectionId: string) => void
  submitting: boolean
  error: string | null
  onSubmit: () => void
}

/** G06-E: every section at a glance, the uploaded documents, a confirmation and Submit. */
export function ReviewView({ onNavigate, submitting, error, onSubmit }: ReviewViewProps) {
  const { template, answers, completedSections, documents } = useAssessment()
  const [confirmed, setConfirmed] = useState(false)
  const scrollRef = useRef<FrameScroll>(null)

  useEffect(() => {
    if (error) scrollRef.current?.scrollToEnd({ animated: true })
  }, [error])

  const sections = answerableSections(template)
  const reviews = sections.map((section) => reviewSection(section, answers, completedSections.has(section.id)))
  const incomplete = reviews.filter((r) => r.status === 'missing' || r.status === 'not-started')
  const ready = incomplete.length === 0
  const firstIncomplete = incomplete[0]?.section
  const lastSection = sections[sections.length - 1]

  return (
    <AssessmentFrame
      ref={scrollRef}
      current={REVIEW_SECTION_ID}
      onJump={onNavigate}
      footerNote={!ready ? 'Complete every required answer to submit' : confirmed ? 'Ready to submit' : 'Please confirm your answers'}
      footerIcon={
        ready ? (
          <CircleCheck size={14} strokeWidth={1.8} color={confirmed ? colors.success : colors.gold} />
        ) : (
          <CircleAlert size={14} strokeWidth={1.8} color={colors.pending} />
        )
      }
      footer={
        <View style={styles.actions}>
          <Button variant="ghost" onPress={() => onNavigate(lastSection.id)} style={styles.back}>
            Back
          </Button>
          <Button
            onPress={onSubmit}
            disabled={!ready || !confirmed}
            loading={submitting}
            style={styles.submit}
            iconEnd={<ArrowRight size={16} color={colors.textOnTeal} />}
          >
            Submit assessment
          </Button>
        </View>
      }
    >
      <FadeIn style={styles.header}>
        <Text style={styles.eyebrow}>{`Section ${String(template.sections.length).padStart(2, '0')}`}</Text>
        <Text style={styles.title} accessibilityRole="header">
          Review your answers
        </Text>
        <Text style={styles.description}>
          Check each section before you submit. Your HELIXA professionals read these answers alongside your test results, so
          accuracy matters more than speed.
        </Text>
      </FadeIn>

      <FadeIn delay={80} style={[styles.summary, ready && styles.summaryReady]}>
        {ready ? (
          <CircleCheck size={20} color={colors.success} strokeWidth={1.6} />
        ) : (
          <CircleAlert size={20} color={colors.pending} strokeWidth={1.6} />
        )}
        <View style={styles.summaryText}>
          <Text style={styles.summaryTitle}>{`${sections.length - incomplete.length} of ${sections.length} sections ready`}</Text>
          <Text style={styles.summaryDetail}>
            {ready
              ? 'Every required answer is in place. You can still edit any section.'
              : incomplete.length === 1
                ? `${firstIncomplete?.title} still needs a required answer.`
                : `${incomplete.length} sections still need required answers.`}
          </Text>
          {firstIncomplete ? (
            <Pressable accessibilityRole="button" onPress={() => onNavigate(firstIncomplete.id)} hitSlop={8} style={styles.inlineLink}>
              <Text style={styles.inlineLinkText}>Complete now</Text>
              <ArrowRight size={14} color={colors.teal} />
            </Pressable>
          ) : null}
        </View>
      </FadeIn>

      <UrgentSafetyNotice rules={triggeredSafetyRules(template, answers)} />

      <View style={styles.cards}>
        {reviews.map((review, index) => (
          <FadeIn key={review.section.id} delay={Math.min(140 + index * 40, 460)}>
            <SectionCard review={review} number={index + 1} onEdit={() => onNavigate(review.section.id)} />
          </FadeIn>
        ))}
      </View>

      <View style={styles.documents}>
        <View style={styles.documentsHeader}>
          <Text style={styles.cardTitle}>Uploaded documents</Text>
          <Pressable accessibilityRole="button" onPress={() => onNavigate(DOCUMENTS_SECTION_ID)} hitSlop={8}>
            <Text style={styles.inlineLinkText}>{documents.length ? 'Manage' : 'Add documents'}</Text>
          </Pressable>
        </View>
        {documents.length ? (
          documents.map((doc) => (
            <View key={doc.id} style={styles.documentRow}>
              <FileText size={16} color={colors.teal} strokeWidth={1.6} />
              <Text style={styles.documentName} numberOfLines={1}>
                {doc.fileName}
              </Text>
              <Text style={styles.documentSize}>{formatSize(doc.sizeBytes)}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.muted}>No documents uploaded. This is optional.</Text>
        )}
      </View>

      <View style={[styles.confirm, shadow.card]}>
        <View style={styles.accent} />
        <Text style={styles.cardTitle}>Before you submit</Text>
        <View style={!ready && styles.disabled} pointerEvents={ready ? 'auto' : 'none'}>
          <Checkbox
            checked={confirmed && ready}
            onChange={setConfirmed}
            label="I confirm my answers are accurate and complete to the best of my knowledge."
          />
        </View>
        <View style={styles.privacy}>
          <ShieldCheck size={15} color={colors.gold} strokeWidth={1.8} />
          <Text style={styles.privacyText}>
            Your answers are encrypted and seen only by your authorised HELIXA professionals. After you submit, any changes are
            made as amendments so your professionals can see what changed.
          </Text>
        </View>
      </View>

      {error ? <Alert tone="error">{error}</Alert> : null}

      <Text style={styles.safety}>This questionnaire does not provide a diagnosis or emergency monitoring.</Text>
    </AssessmentFrame>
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
  submit: {
    flex: 1,
  },
  header: {
    gap: space[2],
  },
  eyebrow: {
    fontFamily: fonts.sansBold,
    fontSize: text.xxs,
    letterSpacing: 2.6,
    textTransform: 'uppercase',
    color: colors.goldHover,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 34,
    lineHeight: 43,
    color: colors.teal,
  },
  description: {
    fontFamily: fonts.sansLight,
    fontSize: text.sm,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  summary: {
    flexDirection: 'row',
    gap: space[3],
    padding: space[4],
    borderWidth: 1,
    borderColor: 'rgba(168, 122, 53, 0.3)',
    borderRadius: radius.lg,
    backgroundColor: colors.pendingBg,
  },
  summaryReady: {
    borderColor: 'rgba(78, 125, 94, 0.3)',
    backgroundColor: colors.successBg,
  },
  summaryText: {
    flex: 1,
    gap: space[1],
  },
  summaryTitle: {
    fontFamily: fonts.sansBold,
    fontSize: text.sm,
    color: colors.text,
  },
  summaryDetail: {
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  inlineLink: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space[1],
    marginTop: space[1],
  },
  inlineLinkText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.teal,
  },
  cards: {
    gap: space[3],
  },
  sectionCard: {
    gap: space[2],
    padding: space[4],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  sectionTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionNumber: {
    fontFamily: fonts.sansBold,
    fontSize: text.xxs,
    letterSpacing: 1.8,
    color: colors.goldHover,
  },
  status: {
    paddingVertical: 3,
    paddingHorizontal: space[2],
    borderRadius: radius.pill,
    overflow: 'hidden',
    fontFamily: fonts.sansSemiBold,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.textMuted,
    backgroundColor: colors.ivoryDeep,
  },
  statusDone: {
    color: colors.success,
    backgroundColor: colors.successBg,
  },
  statusWarn: {
    color: colors.pending,
    backgroundColor: colors.pendingBg,
  },
  sectionTitle: {
    fontFamily: fonts.serif,
    fontSize: 21,
    lineHeight: 27,
    color: colors.teal,
  },
  private: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
  },
  highlight: {
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  edit: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space[1],
    marginTop: space[1],
  },
  editText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xs,
    color: colors.gold,
  },
  documents: {
    gap: space[3],
    padding: space[5],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.ivorySoft,
  },
  documentsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontFamily: fonts.serif,
    fontSize: 22,
    lineHeight: 28,
    color: colors.teal,
  },
  documentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  documentName: {
    flex: 1,
    fontFamily: fonts.sansMedium,
    fontSize: text.sm,
    color: colors.text,
  },
  documentSize: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textMuted,
  },
  muted: {
    fontFamily: fonts.sans,
    fontSize: text.sm,
    color: colors.textMuted,
  },
  confirm: {
    gap: space[3],
    padding: space[5],
    paddingTop: space[6],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  accent: {
    position: 'absolute',
    top: 0,
    left: '20%',
    right: '20%',
    height: 2,
    backgroundColor: colors.gold,
    opacity: 0.75,
  },
  disabled: {
    opacity: 0.45,
  },
  privacy: {
    flexDirection: 'row',
    gap: space[2],
  },
  privacyText: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  safety: {
    textAlign: 'center',
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 18,
    color: colors.textMuted,
  },
})
