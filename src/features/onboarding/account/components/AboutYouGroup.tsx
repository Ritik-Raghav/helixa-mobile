import React from 'react'
import { View } from 'react-native'
import { FormDate, FormField, FormGroup, FormSelect } from '../../../../components/ui/form'
import { isComplete } from '../../../../components/ui/dateParts'
import type { FieldReveal } from '../hooks/useFieldReveal'
import type { AccountFormState } from '../hooks/useAccountForm'
import { MAX_AGE, MIN_AGE } from '../model/accountForm'
import { COUNTRY_OPTIONS } from '../model/countries'

interface AboutYouGroupProps {
  form: AccountFormState
  fields: FieldReveal
}

export function AboutYouGroup({ form, fields }: AboutYouGroupProps) {
  const { values, errors, setField, touch } = form
  return (
    <FormGroup title="About you" footer="Use your full name as it appears on your passport.">
      <View ref={fields.anchor('fullName')} collapsable={false}>
        <FormField
          ref={fields.input('fullName')}
          label="Full name"
          value={values.fullName}
          onChangeText={(value) => setField('fullName', value)}
          onBlur={() => touch('fullName')}
          error={errors.fullName}
          placeholder="First and last name"
          autoComplete="name"
          textContentType="name"
          autoCapitalize="words"
          returnKeyType="done"
          maxLength={120}
        />
      </View>
      <View ref={fields.anchor('dateOfBirth')} collapsable={false}>
        <FormDate
          label="Date of birth"
          value={values.dateOfBirth}
          onChange={(value) => {
            setField('dateOfBirth', value)
            if (isComplete(value)) touch('dateOfBirth')
          }}
          minAge={MIN_AGE}
          maxAge={MAX_AGE}
          error={errors.dateOfBirth}
        />
      </View>
      <View ref={fields.anchor('country')} collapsable={false}>
        <FormSelect
          label="Country"
          sheetTitle="Country of residence"
          options={COUNTRY_OPTIONS}
          value={values.country}
          placeholder="Where you live"
          onChange={(value) => {
            setField('country', value)
            touch('country')
          }}
          error={errors.country}
        />
      </View>
    </FormGroup>
  )
}
