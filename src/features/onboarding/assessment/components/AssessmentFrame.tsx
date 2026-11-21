import React, { forwardRef, useState, type ComponentRef, type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { KeyboardAwareScrollView } from '../../../../components/ui/KeyboardAwareScrollView'
import { colors, space } from '../../../../theme/tokens'
import { useSession } from '../../../auth/session/SessionContext'
import { OnboardingHeader } from '../../components/OnboardingHeader'
import { STEP_FOOTER_HEIGHT, StepFooter } from '../../components/StepFooter'
import { answerableSections } from '../model/sections'
import { useAssessment } from '../state/AssessmentContext'
import { SectionStrip } from './SectionStrip'

export type FrameScroll = ComponentRef<typeof KeyboardAwareScrollView>

interface AssessmentFrameProps {
  /** Current section id, or `review`; omitted on the confirmation screen. */
  current?: string
  onJump?: (sectionId: string) => void
  footerNote?: string
  footerIcon?: ReactNode
  footer: ReactNode
  children: ReactNode
}

/** Header with "Save & exit", the section strip, the scrolling questions and the pinned actions. */
export const AssessmentFrame = forwardRef<FrameScroll, AssessmentFrameProps>(function AssessmentFrameInner(
  { current, onJump, footerNote, footerIcon, footer, children },
  ref,
) {
  const { signOut } = useSession()
  const { template, completedSections, flush } = useAssessment()
  const [leaving, setLeaving] = useState(false)
  const sections = answerableSections(template)
  const done = sections.filter((section) => completedSections.has(section.id)).length

  const saveAndExit = async () => {
    if (leaving) return
    setLeaving(true)
    await flush()
    await signOut()
  }

  return (
    <View style={styles.screen}>
      <OnboardingHeader
        step="assessment"
        progress={current ? (done / sections.length) * 0.95 : 1}
        actionLabel={leaving ? 'Saving…' : 'Save & exit'}
        onAction={saveAndExit}
      />
      {current && onJump ? <SectionStrip current={current} onJump={onJump} /> : null}
      <KeyboardAwareScrollView ref={ref}>
        {/* Spacing lives on this wrapper: the scroll view nests its children one level down. */}
        <View style={[styles.content, { paddingBottom: STEP_FOOTER_HEIGHT + space[12] }]}>{children}</View>
      </KeyboardAwareScrollView>
      <StepFooter note={footerNote} icon={footerIcon}>
        {footer}
      </StepFooter>
    </View>
  )
})

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.ivory,
  },
  content: {
    gap: space[5],
    paddingHorizontal: space[4],
    paddingTop: space[6],
  },
})
