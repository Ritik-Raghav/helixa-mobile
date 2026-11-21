import React from 'react'
import { StyleSheet, View } from 'react-native'
import { FormField, FormGroup } from '../../../../components/ui/form'
import { PasswordStrength } from '../../../../components/ui/PasswordStrength'
import { space } from '../../../../theme/tokens'
import type { AccountFormState } from '../hooks/useAccountForm'
import type { FieldReveal } from '../hooks/useFieldReveal'
import { VerifiedMark } from './VerifiedMark'

interface PasswordGroupProps {
  form: AccountFormState
  fields: FieldReveal
}

export function PasswordGroup({ form, fields }: PasswordGroupProps) {
  const { values, errors, setField, touch } = form
  const matches = Boolean(values.confirmPassword) && values.password === values.confirmPassword

  return (
    <FormGroup title="Password" footer="At least 10 characters, with a letter and a number.">
      <View ref={fields.anchor('password')} collapsable={false}>
        <FormField
          ref={fields.input('password')}
          label="Password"
          secure
          value={values.password}
          onChangeText={(value) => setField('password', value)}
          onBlur={() => touch('password')}
          error={errors.password}
          placeholder="Create a password"
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => fields.focus('confirmPassword')}
        />
        {values.password ? (
          <View style={styles.strength}>
            <PasswordStrength password={values.password} />
          </View>
        ) : null}
      </View>
      <View ref={fields.anchor('confirmPassword')} collapsable={false}>
        <FormField
          ref={fields.input('confirmPassword')}
          label="Confirm"
          secure
          value={values.confirmPassword}
          onChangeText={(value) => setField('confirmPassword', value)}
          onBlur={() => touch('confirmPassword')}
          error={errors.confirmPassword}
          placeholder="Re-enter password"
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="done"
          accessory={matches ? <VerifiedMark label="Passwords match" /> : null}
        />
      </View>
    </FormGroup>
  )
}

const styles = StyleSheet.create({
  strength: {
    paddingHorizontal: space[4],
    paddingTop: space[1],
    paddingBottom: space[3],
  },
})
