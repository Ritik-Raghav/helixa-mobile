import { useEffect, useState } from 'react'
import { IDLE_CHECK, useCodeCheck, type CodeCheckState } from '../../../../lib/useCodeCheck'
import { getSignUpOptions, sendEmailCode, sendPhoneCode, verifyEmailCode, verifyPhoneCode } from '../api/accountApi'
import { emailTarget, phoneE164, type AccountForm, type ContactProofs } from '../model/accountForm'

export type ContactField = 'email' | 'phoneNumber'

const tokenOf = (state: CodeCheckState, target: string | null) =>
  state.status === 'verified' && state.target === target ? state.token : undefined

/**
 * The email and mobile code checks on Create account. The server says which ones it needs;
 * a proof only counts while the address or number still matches what was confirmed.
 */
export function useContactChecks(values: AccountForm, onVerified: (field: ContactField) => void) {
  const [required, setRequired] = useState<Record<ContactField, boolean>>({ email: false, phoneNumber: false })
  const [emailState, setEmailState] = useState<CodeCheckState>(IDLE_CHECK)
  const [phoneState, setPhoneState] = useState<CodeCheckState>(IDLE_CHECK)

  useEffect(() => {
    let active = true
    getSignUpOptions()
      .then((options) => {
        if (active) setRequired({ email: Boolean(options.emailVerification), phoneNumber: options.phoneVerification })
      })
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [])

  const emailValue = emailTarget(values)
  const phoneValue = phoneE164(values)

  const email = useCodeCheck({
    target: emailValue,
    state: emailState,
    onChange: (next) => {
      setEmailState(next)
      if (next.status === 'verified') onVerified('email')
    },
    send: sendEmailCode,
    verify: verifyEmailCode,
  })

  const phone = useCodeCheck({
    target: phoneValue,
    state: phoneState,
    onChange: (next) => {
      setPhoneState(next)
      if (next.status === 'verified') onVerified('phoneNumber')
    },
    send: sendPhoneCode,
    verify: verifyPhoneCode,
  })

  const proofs: ContactProofs = {
    emailVerificationToken: tokenOf(emailState, emailValue),
    phoneVerificationToken: tokenOf(phoneState, phoneValue),
  }

  return {
    required,
    email,
    phone,
    proofs,
    unverified: {
      email: required.email && !email.verified,
      phoneNumber: required.phoneNumber && !phone.verified,
    } as Record<ContactField, boolean>,
    /** The server turned down a proof: ask for that check (again). */
    restart: (field: ContactField) => {
      setRequired((current) => ({ ...current, [field]: true }))
      if (field === 'email') setEmailState(IDLE_CHECK)
      else setPhoneState(IDLE_CHECK)
    },
  }
}

export type ContactChecks = ReturnType<typeof useContactChecks>
