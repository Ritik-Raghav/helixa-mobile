import React, { useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { ArrowRight } from 'lucide-react-native'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { PasswordField } from '../../../components/ui/PasswordField'
import { TextField, type TextInputHandle } from '../../../components/ui/TextField'
import { colors, space } from '../../../theme/tokens'
import { describeSignInError } from '../model/signInErrors'
import type { Credentials } from '../model/types'
import { hasErrors, validateCredentials, type CredentialErrors } from '../model/validation'
import { useSession } from '../session/SessionContext'

export function SignInForm() {
  const { signIn } = useSession()
  const [values, setValues] = useState<Credentials>({ email: '', password: '' })
  const [errors, setErrors] = useState<CredentialErrors>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const passwordRef = useRef<TextInputHandle>(null)

  const update = (field: keyof Credentials, value: string) => {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setServerError(null)
  }

  const submit = async () => {
    const found = validateCredentials(values)
    setErrors(found)
    if (hasErrors(found) || busy) return
    setBusy(true)
    try {
      await signIn(values)
    } catch (error) {
      setServerError(describeSignInError(error))
      setBusy(false)
    }
  }

  return (
    <View style={styles.form}>
      <TextField
        label="Email address"
        value={values.email}
        error={errors.email}
        onChangeText={(value) => update('email', value)}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordRef.current?.focus()}
        placeholder="you@example.com"
      />
      <PasswordField
        ref={passwordRef}
        label="Password"
        value={values.password}
        error={errors.password}
        onChangeText={(value) => update('password', value)}
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={submit}
        placeholder="Enter your password"
      />
      {serverError && <Alert tone="error">{serverError}</Alert>}
      <Button
        onPress={submit}
        loading={busy}
        iconEnd={<ArrowRight size={16} color={colors.textOnTeal} />}
        style={styles.submit}
      >
        Sign in
      </Button>
    </View>
  )
}

const styles = StyleSheet.create({
  form: {
    gap: space[5],
  },
  submit: {
    marginTop: space[1],
  },
})
