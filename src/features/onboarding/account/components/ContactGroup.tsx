import React from 'react'
import { View } from 'react-native'
import { FormField, FormGroup, FormPhone } from '../../../../components/ui/form'
import type { AccountFormState } from '../hooks/useAccountForm'
import type { ContactChecks } from '../hooks/useContactChecks'
import type { FieldReveal } from '../hooks/useFieldReveal'
import { emailTarget, phoneE164 } from '../model/accountForm'
import { DIAL_CODE_OPTIONS, dialLabel } from '../model/countries'
import { CodeRow } from './CodeRow'
import { VerifiedMark } from './VerifiedMark'

interface ContactGroupProps {
  form: AccountFormState
  fields: FieldReveal
  checks: ContactChecks
}

/** Email and mobile, each confirmed with a code right under it when the server asks for it. */
export function ContactGroup({ form, fields, checks }: ContactGroupProps) {
  const { values, errors, setField, touch } = form
  const { required, email, phone } = checks

  return (
    <FormGroup title="Contact">
      <View ref={fields.anchor('email')} collapsable={false}>
        <FormField
          ref={fields.input('email')}
          label="Email"
          value={values.email}
          onChangeText={(value) => setField('email', value)}
          onBlur={() => touch('email')}
          error={errors.email}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => fields.focus('phoneNumber')}
          accessory={email.verified ? <VerifiedMark label="Email confirmed" /> : null}
        />
      </View>
      {required.email && !email.verified ? (
        <CodeRow check={email} ready={emailTarget(values) !== null} prompt="Confirm your email with a code" codeLabel="Email code" />
      ) : null}
      <View ref={fields.anchor('phoneNumber')} collapsable={false}>
        <FormPhone
          ref={fields.input('phoneNumber')}
          label="Mobile"
          dialCodeOptions={DIAL_CODE_OPTIONS}
          dialCode={values.phoneCountry}
          dialCodeLabel={dialLabel(values.phoneCountry)}
          onDialCodeChange={(value) => setField('phoneCountry', value)}
          number={values.phoneNumber}
          onNumberChange={(value) => setField('phoneNumber', value)}
          onBlur={() => touch('phoneNumber')}
          error={errors.phoneNumber}
          placeholder="7911 123456"
          returnKeyType="done"
          accessory={phone.verified ? <VerifiedMark label="Mobile number confirmed" /> : null}
        />
      </View>
      {required.phoneNumber && !phone.verified ? (
        <CodeRow check={phone} ready={phoneE164(values) !== null} prompt="Confirm your number with a code" codeLabel="SMS code" smsAutofill />
      ) : null}
    </FormGroup>
  )
}
