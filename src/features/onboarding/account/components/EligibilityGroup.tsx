import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { FormCheck, FormGroup } from '../../../../components/ui/form'
import { colors, fonts, space, text } from '../../../../theme/tokens'
import type { AccountFormState } from '../hooks/useAccountForm'
import type { FieldReveal } from '../hooks/useFieldReveal'
import { ELIGIBILITY } from '../model/accountForm'

interface EligibilityGroupProps {
  form: AccountFormState
  fields: FieldReveal
}

export function EligibilityGroup({ form, fields }: EligibilityGroupProps) {
  const { values, errors, setField } = form
  const groupError = ELIGIBILITY.map(({ name }) => errors[name]).find(Boolean)

  return (
    <View ref={fields.anchor('isAdult')} collapsable={false} style={styles.stack}>
      <FormGroup title="Eligibility" footer="We need these to provide care and prescriptions that meet the rules where you live.">
        {ELIGIBILITY.map(({ name, label }) => (
          <FormCheck key={name} label={label} checked={values[name]} invalid={Boolean(errors[name])} onChange={(checked) => setField(name, checked)} />
        ))}
      </FormGroup>
      {groupError ? (
        <Text style={styles.error} accessibilityRole="alert">
          {groupError}
        </Text>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  stack: {
    gap: space[2],
  },
  error: {
    marginHorizontal: space[4],
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.urgent,
  },
})
