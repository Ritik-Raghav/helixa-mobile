import React, { useEffect, useMemo, useState } from 'react'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { ApiError } from '../../../lib/api/client'
import type { RootScreenProps } from '../../../navigation/types'
import { useSession } from '../../auth/session/SessionContext'
import { getSignUpOptions, sendEmailCode, sendPhoneCode, verifyEmailCode, verifyPhoneCode } from '../../onboarding/account/api/accountApi'
import { phoneE164 } from '../../onboarding/account/model/accountForm'
import { COUNTRIES, DEFAULT_COUNTRY, DIAL_CODE_OPTIONS } from '../../onboarding/account/model/countries'
import { updateContact } from '../api/profileApi'
import { CodeCheck, type CodeCheckState } from '../components/CodeCheck'
import { FormField, FormGroup, FormSelect } from '../../../components/ui/form'
import { SubScreen } from '../components/SubScreen'
import { formatPhone } from '../model/format'
import { setProfile, useProfile } from '../state/profileStore'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

type FieldErrors = { email?: string; phone?: string; currentPassword?: string }

/** Where the guest's current number's country is, for the dialling-code picker. */
function countryOfNumber(e164: string | undefined) {
  if (!e164) return DEFAULT_COUNTRY
  return [...COUNTRIES].sort((a, b) => b.dialCode.length - a.dialCode.length).find((item) => e164.startsWith(item.dialCode))?.code ?? DEFAULT_COUNTRY
}

/** Change the email address (password, then a code when required) or the mobile number (a code when required). */
export function EditContactScreen({ navigation, route }: RootScreenProps<'EditContact'>) {
  const { field } = route.params
  const isEmail = field === 'email'
  const { state } = useProfile()
  const { session, applyProgress } = useSession()
  const current = state.status === 'ready' ? state.data.details : null

  const [email, setEmail] = useState('')
  const [phoneCountry, setPhoneCountry] = useState(() => countryOfNumber(current?.phone))
  const [phoneNumber, setPhoneNumber] = useState('')
  const [password, setPassword] = useState('')
  const [needsCode, setNeedsCode] = useState<boolean | null>(null)
  const [check, setCheck] = useState<CodeCheckState>({ status: 'idle' })
  const [errors, setErrors] = useState<FieldErrors>({})
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getSignUpOptions()
      .then((options) => setNeedsCode(isEmail ? Boolean(options.emailVerification) : options.phoneVerification))
      .catch(() => setNeedsCode(true))
  }, [isEmail])

  const newEmail = email.trim().toLowerCase()
  const newPhone = useMemo(() => phoneE164({ phoneCountry, phoneNumber }), [phoneCountry, phoneNumber])
  const target = isEmail ? (EMAIL.test(newEmail) && newEmail !== current?.email ? newEmail : null) : newPhone !== current?.phone ? newPhone : null
  const verified = check.status === 'verified' && check.target === target

  const save = async () => {
    setError(null)
    const found: FieldErrors = {}
    if (isEmail) {
      if (!EMAIL.test(newEmail)) found.email = 'Please enter a valid email address.'
      else if (newEmail === current?.email) found.email = 'This is already your email address.'
      if (!password) found.currentPassword = 'Please enter your password.'
    } else if (!newPhone) found.phone = 'Please enter a valid mobile number.'
    else if (newPhone === current?.phone) found.phone = 'This is already your mobile number.'
    setErrors(found)
    if (Object.keys(found).length) return
    if (needsCode && !verified) {
      setError(`Please confirm your new ${isEmail ? 'email' : 'number'} with the code first.`)
      return
    }
    setSaving(true)
    try {
      const token = check.status === 'verified' ? check.token : undefined
      const result = await updateContact(
        isEmail
          ? { email: newEmail, currentPassword: password, ...(token ? { emailVerificationToken: token } : {}) }
          : { phone: newPhone!, ...(token ? { phoneVerificationToken: token } : {}) },
      )
      setProfile(result.profile)
      if (session.status === 'signed-in') applyProgress({ user: result.user, onboarding: session.onboarding })
      navigation.goBack()
    } catch (failure) {
      if (failure instanceof ApiError && failure.kind === 'http' && failure.status && failure.status < 500) {
        if (failure.field === 'currentPassword') setErrors({ currentPassword: failure.message })
        else if (failure.field === 'email' || failure.field === 'phone') setErrors({ [failure.field]: failure.message })
        else setError(failure.message)
        if (failure.code === 'EMAIL_NOT_VERIFIED' || failure.code === 'PHONE_NOT_VERIFIED') setCheck({ status: 'idle' })
      } else {
        setError("We couldn't save the change. Please check your connection and try again.")
      }
      setSaving(false)
    }
  }

  return (
    <SubScreen title={isEmail ? 'Change email' : 'Change mobile number'}>
      <FormGroup>
        {isEmail ? (
          <FormField label="Current" value={current?.email ?? ''} readOnly />
        ) : (
          <FormField label="Current" value={current ? formatPhone(current.phone) : ''} readOnly />
        )}
        {isEmail ? (
          <FormField
            label="New email"
            value={email}
            onChangeText={(value) => {
              setEmail(value)
              setErrors((list) => ({ ...list, email: undefined }))
            }}
            error={errors.email}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            autoComplete="email"
            textContentType="emailAddress"
            placeholder="name@example.com"
          />
        ) : (
          <FormSelect
            label="Country code"
            sheetTitle="Country code"
            options={DIAL_CODE_OPTIONS}
            value={phoneCountry}
            onChange={setPhoneCountry}
          />
        )}
        {isEmail ? null : (
          <FormField
            label="New number"
            value={phoneNumber}
            onChangeText={(value) => {
              setPhoneNumber(value)
              setErrors((list) => ({ ...list, phone: undefined }))
            }}
            error={errors.phone}
            keyboardType="phone-pad"
            autoComplete="tel"
            textContentType="telephoneNumber"
            placeholder="Mobile number"
          />
        )}
      </FormGroup>

      {needsCode ? (
        <CodeCheck
          target={target}
          noun={isEmail ? 'email' : 'mobile number'}
          state={check}
          onChange={setCheck}
          send={isEmail ? sendEmailCode : sendPhoneCode}
          verify={isEmail ? verifyEmailCode : verifyPhoneCode}
        />
      ) : null}

      {isEmail ? (
        <FormGroup footer="For your security, changing your email needs your current password.">
          <FormField
            label="Password"
            value={password}
            onChangeText={(value) => {
              setPassword(value)
              setErrors((list) => ({ ...list, currentPassword: undefined }))
            }}
            error={errors.currentPassword}
            secure
            autoComplete="current-password"
            textContentType="password"
            placeholder="Current password"
          />
        </FormGroup>
      ) : null}

      {error ? <Alert tone="error">{error}</Alert> : null}
      <Button onPress={save} loading={saving} disabled={needsCode === null}>
        Save
      </Button>
    </SubScreen>
  )
}
