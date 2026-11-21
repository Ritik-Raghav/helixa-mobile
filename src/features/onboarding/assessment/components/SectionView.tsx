import React, { useRef, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { ArrowRight, CircleAlert, Lock, ShieldCheck } from 'lucide-react-native'
import { Button } from '../../../../components/ui/Button'
import { FadeIn } from '../../../../components/ui/FadeIn'
import { colors, fonts, radius, space, text } from '../../../../theme/tokens'
import { isVisible, missingRequired } from '../model/evaluate'
import { sectionSafetyRules } from '../model/safety'
import { REVIEW_SECTION_ID } from '../model/sections'
import type { AssessmentSection } from '../model/types'
import { useAssessment } from '../state/AssessmentContext'
import { AssessmentFrame, type FrameScroll } from './AssessmentFrame'
import { ProgrammeBanner, UrgentSafetyNotice } from './InfoBlocks'
import { QuestionRenderer } from './QuestionRenderer'

const SCROLL_MARGIN = space[4]

interface SectionViewProps {
  section: AssessmentSection
  onNavigate: (sectionId: string) => void
}

/** One questionnaire section (G06-B), rendered from the template. */
export function SectionView({ section, onNavigate }: SectionViewProps) {
  const { template, answers, completeSection } = useAssessment()
  const [attempted, setAttempted] = useState(false)
  const scrollRef = useRef<FrameScroll>(null)
  const listTop = useRef(0)
  const positions = useRef(new Map<string, number>())

  const index = template.sections.findIndex((s) => s.id === section.id)
  const previous = template.sections[index - 1]
  const next = template.sections[index + 1]
  const missing = attempted ? missingRequired(section, answers) : []
  const visible = section.questions.filter((q) => isVisible(q, answers))
  const urgentRules = sectionSafetyRules(template, section, answers)

  const goNext = () => {
    const stillMissing = missingRequired(section, answers)
    if (stillMissing.length) {
      setAttempted(true)
      const y = positions.current.get(stillMissing[0])
      if (y !== undefined) scrollRef.current?.scrollTo({ y: Math.max(0, listTop.current + y - SCROLL_MARGIN), animated: true })
      return
    }
    if (section.questions.length) completeSection(section.id)
    if (next) onNavigate(next.id)
  }


  return (
    <AssessmentFrame
      ref={scrollRef}
      current={section.id}
      onJump={onNavigate}
      footerNote={
        missing.length
          ? `${missing.length} required ${missing.length === 1 ? 'answer' : 'answers'} still needed`
          : 'Your answers are confidential and save automatically.'
      }
      footerIcon={
        missing.length ? (
          <CircleAlert size={14} strokeWidth={1.8} color={colors.urgent} />
        ) : (
          <Lock size={13} strokeWidth={1.8} color={colors.gold} />
        )
      }
      footer={
        <View style={styles.actions}>
          {previous ? (
            <Button variant="ghost" onPress={() => onNavigate(previous.id)} style={styles.back}>
              Back
            </Button>
          ) : null}
          <Button
            onPress={goNext}
            style={styles.continue}
            iconEnd={<ArrowRight size={16} color={colors.textOnTeal} />}
            accessibilityHint={next?.id === REVIEW_SECTION_ID ? 'Opens the review of all your answers' : 'Saves this section and continues'}
          >
            {next && next.id !== REVIEW_SECTION_ID ? 'Continue' : 'Review answers'}
          </Button>
        </View>
      }
    >
      <FadeIn style={styles.header}>
        <Text style={styles.eyebrow}>{`Section ${String(index + 1).padStart(2, '0')}`}</Text>
        <Text style={styles.title} accessibilityRole="header">
          {section.title}
        </Text>
        {section.description ? <Text style={styles.description}>{section.description}</Text> : null}
      </FadeIn>

      {index === 0 ? (
        <FadeIn delay={80}>
          <ProgrammeBanner />
        </FadeIn>
      ) : null}

      {section.sensitive ? (
        <FadeIn delay={80} style={styles.privacy}>
          <ShieldCheck size={16} color={colors.roseInk} strokeWidth={1.8} />
          <Text style={styles.privacyText}>
            These questions are confidential and seen only by your authorised HELIXA professionals. Every question offers
            “Prefer not to answer”.
          </Text>
        </FadeIn>
      ) : null}

      <View
        style={styles.questions}
        onLayout={(event) => {
          listTop.current = event.nativeEvent.layout.y
        }}
      >
        {visible.map((question, i) => (
          <View
            key={question.id}
            onLayout={(event) => {
              positions.current.set(question.id, event.nativeEvent.layout.y)
            }}
          >
            <FadeIn delay={Math.min(120 + i * 50, 420)} style={styles.question}>
              <QuestionRenderer question={question} showError={missing.includes(question.id)} />
              {/* Urgent guidance sits right under the answer that triggers it, so it is never off screen. */}
              <UrgentSafetyNotice rules={urgentRules.filter((rule) => rule.when.questionId === question.id)} />
            </FadeIn>
          </View>
        ))}
      </View>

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
  continue: {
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
  privacy: {
    flexDirection: 'row',
    gap: space[3],
    padding: space[4],
    borderWidth: 1,
    borderColor: 'rgba(194, 135, 122, 0.35)',
    borderRadius: radius.lg,
    backgroundColor: colors.roseBg,
  },
  privacyText: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 21,
    color: colors.textSecondary,
  },
  questions: {
    gap: space[4],
  },
  question: {
    gap: space[3],
  },
  safety: {
    marginTop: space[2],
    textAlign: 'center',
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 18,
    color: colors.textMuted,
  },
})
