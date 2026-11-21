import React, { useState } from 'react'
import { Keyboard, StyleSheet, Text, View } from 'react-native'
import { ArrowRight, Lock } from 'lucide-react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Alert } from '../../../../components/ui/Alert'
import { Button } from '../../../../components/ui/Button'
import { FadeIn } from '../../../../components/ui/FadeIn'
import { KeyboardAwareScrollView } from '../../../../components/ui/KeyboardAwareScrollView'
import { ApiError } from '../../../../lib/api/client'
import type { RootScreenProps } from '../../../../navigation/types'
import { colors, fonts, space, text } from '../../../../theme/tokens'
import { type } from '../../../../theme/typography'
import { useSession } from '../../../auth/session/SessionContext'
import { OnboardingHeader } from '../../components/OnboardingHeader'
import { AboutYouGroup } from '../components/AboutYouGroup'
import { ContactGroup } from '../components/ContactGroup'
import { EligibilityGroup } from '../components/EligibilityGroup'
import { PasswordGroup } from '../components/PasswordGroup'
import { useAccountForm } from '../hooks/useAccountForm'
import { useContactChecks, type ContactField } from '../hooks/useContactChecks'
import { useFieldReveal } from '../hooks/useFieldReveal'
import { FIELD_ORDER, toSignUpRequest } from '../model/accountForm'
import { describeSignUpError } from '../model/signUpErrors'

const UNCONFIRMED: Record<ContactField, string> = {
  email: 'Confirm your email with the code to continue.',
  phoneNumber: 'Confirm your mobile number with the code to continue.',
}

const REJECTED_PROOF: Record<string, ContactField> = {
  EMAIL_NOT_VERIFIED: 'email',
  PHONE_NOT_VERIFIED: 'phoneNumber',
}

/** G03: create an account. When the server asks for it, the email and mobile number are confirmed with codes on this form first. */
export function CreateAccountScreen({ navigation }: RootScreenProps<'CreateAccount'>) {
  const { signUp } = useSession()
  const insets = useSafeAreaInsets()
  const form = useAccountForm()
  const fields = useFieldReveal()
  const checks = useContactChecks(form.values, form.clearServerError)
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const submit = async () => {
    if (busy) return
    Keyboard.dismiss()
    form.markSubmitted()
    setFormError(null)

    for (const field of ['email', 'phoneNumber'] as const) {
      if (checks.unverified[field] && !form.allErrors[field]) form.setServerError(field, UNCONFIRMED[field])
    }
    const firstInvalid = FIELD_ORDER.find(
      (field) => form.allErrors[field] || ((field === 'email' || field === 'phoneNumber') && checks.unverified[field]),
    )
    if (firstInvalid) return fields.reveal(firstInvalid)

    setBusy(true)
    try {
      await signUp(toSignUpRequest(form.values, checks.proofs))
    } catch (error) {
      setBusy(false)
      const failure = describeSignUpError(error)
      const rejected = error instanceof ApiError && error.code ? REJECTED_PROOF[error.code] : undefined
      if (rejected) checks.restart(rejected)
      if (failure.field) {
        form.setServerError(failure.field, failure.message)
        fields.reveal(failure.field)
      } else {
        setFormError(failure.message)
      }
    }
  }

  return (
    <View style={styles.screen}>
      <OnboardingHeader step="account" actionLabel="Sign in" onAction={() => navigation.navigate('SignIn')} />
      <KeyboardAwareScrollView
        ref={fields.scrollRef}
        keyboardDismissMode="on-drag"
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + space[8] }]}
      >
        <View ref={fields.contentRef} collapsable={false} style={styles.content}>
          <FadeIn>
            <View style={styles.intro}>
              <Text style={styles.title} accessibilityRole="header">
                Create your account
              </Text>
              <Text style={type.description}>We use these details to provide care that meets the rules where you live.</Text>
            </View>
          </FadeIn>

          <FadeIn delay={80} style={styles.groups}>
            <AboutYouGroup form={form} fields={fields} />
            <ContactGroup form={form} fields={fields} checks={checks} />
            <PasswordGroup form={form} fields={fields} />
            <EligibilityGroup form={form} fields={fields} />
          </FadeIn>

          <View style={styles.actions}>
            {formError ? <Alert tone="error">{formError}</Alert> : null}
            <Button
              onPress={submit}
              loading={busy}
              iconEnd={<ArrowRight size={16} color={colors.textOnTeal} />}
              accessibilityHint="Creates your HELIXA account"
            >
              Create account
            </Button>
            <View style={styles.note}>
              <Lock size={12} color={colors.textMuted} strokeWidth={2} />
              <Text style={styles.noteText}>Your information is encrypted and confidential.</Text>
            </View>
          </View>

          <Text style={[type.finePrint, styles.disclaimer]}>
            HELIXA does not provide emergency care. In an emergency, call your local emergency number.
          </Text>
        </View>
      </KeyboardAwareScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.ivory,
  },
  scroll: {
    flexGrow: 1,
  },
  content: {
    gap: space[6],
    paddingHorizontal: space[4],
    paddingTop: space[5],
  },
  intro: {
    gap: space[1],
    paddingHorizontal: space[1],
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 30,
    lineHeight: 36,
    color: colors.teal,
  },
  groups: {
    gap: space[5],
  },
  actions: {
    gap: space[3],
  },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[2],
  },
  noteText: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textMuted,
  },
  disclaimer: {
    paddingHorizontal: space[4],
    textAlign: 'center',
  },
})
