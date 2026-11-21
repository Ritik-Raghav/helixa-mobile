import React, { forwardRef, type ComponentRef, type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { FadeIn } from '../../../../components/ui/FadeIn'
import { KeyboardAwareScrollView } from '../../../../components/ui/KeyboardAwareScrollView'
import { colors, space } from '../../../../theme/tokens'
import { useSession } from '../../../auth/session/SessionContext'
import { OnboardingHeader } from '../../components/OnboardingHeader'
import { STEP_FOOTER_HEIGHT, StepFooter } from '../../components/StepFooter'
import { StepIntro } from '../../components/StepIntro'
import { SubStepRail, type DiagnosticStep } from './SubStepRail'

export type FrameScroll = ComponentRef<typeof KeyboardAwareScrollView>

interface DiagnosticsFrameProps {
  step: DiagnosticStep
  done: ReadonlySet<DiagnosticStep>
  onSelectStep: (step: DiagnosticStep) => void
  title: string
  description?: string
  /** Share of the Diagnostics step finished, 0 to 1. */
  progress: number
  footerNote?: string
  footerIcon?: ReactNode
  footer?: ReactNode
  children: ReactNode
}

/** Header, intro, sub-step rail, scrolling body and pinned actions for every Diagnostics sub-step. */
export const DiagnosticsFrame = forwardRef<FrameScroll, DiagnosticsFrameProps>(function DiagnosticsFrameInner(
  { step, done, onSelectStep, title, description, progress, footerNote, footerIcon, footer, children },
  ref,
) {
  const { signOut } = useSession()

  return (
    <View style={styles.screen}>
      <OnboardingHeader step="diagnostics" progress={progress} actionLabel="Sign out" onAction={signOut} />
      <KeyboardAwareScrollView ref={ref}>
        <View style={[styles.content, { paddingBottom: (footer ? STEP_FOOTER_HEIGHT : 0) + space[12] }]}>
          <FadeIn>
            <StepIntro step="diagnostics" title={title} description={description} />
          </FadeIn>
          <FadeIn delay={60}>
            <SubStepRail current={step} done={done} onSelect={onSelectStep} />
          </FadeIn>
          {children}
        </View>
      </KeyboardAwareScrollView>
      {footer ? (
        <StepFooter note={footerNote} icon={footerIcon}>
          {footer}
        </StepFooter>
      ) : null}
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
