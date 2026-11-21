import React, { forwardRef, useImperativeHandle, useRef } from 'react'
import { StyleSheet, View } from 'react-native'
import { SelectField } from '../../../../components/ui/SelectField'
import { TextField, type TextInputHandle } from '../../../../components/ui/TextField'
import { colors, space } from '../../../../theme/tokens'
import { ACCESS_NOTES_MAX, type AddressErrors, type AddressField, type AddressValues } from '../model/addressForm'

type TextFieldName = Exclude<AddressField, 'countryCode'>

const TEXT_ORDER: readonly TextFieldName[] = ['line1', 'line2', 'city', 'region', 'postcode', 'accessNotes']

export interface AddressFieldsHandle {
  /** Focuses the first field with an error. Returns false if that field cannot take focus (the country). */
  focusFirstError: (errors: AddressErrors) => boolean
}

interface AddressFieldsProps {
  values: AddressValues
  errors: AddressErrors
  onChange: (field: AddressField, value: string) => void
  countryOptions: ReadonlyArray<{ value: string; label: string }>
  notesLabel: string
  notesPlaceholder: string
  editable?: boolean
}

/** Postal address shared by the blood test and ring forms, with "Next" moving down the fields. */
export const AddressFields = forwardRef<AddressFieldsHandle, AddressFieldsProps>(function AddressFieldsInner(
  { values, errors, onChange, countryOptions, notesLabel, notesPlaceholder, editable = true },
  ref,
) {
  const inputs = useRef<Partial<Record<TextFieldName, TextInputHandle | null>>>({})

  useImperativeHandle(ref, () => ({
    focusFirstError: (current) => {
      const first = (['line1', 'line2', 'city', 'region', 'postcode', 'countryCode', 'accessNotes'] as const).find((field) => current[field])
      if (!first || first === 'countryCode') return false
      inputs.current[first]?.focus()
      return true
    },
  }))

  const next = (field: TextFieldName) => {
    const index = TEXT_ORDER.indexOf(field)
    const following = TEXT_ORDER[index + 1]
    if (following && following !== 'accessNotes') inputs.current[following]?.focus()
  }

  const text = (field: TextFieldName, label: string, extra: Partial<React.ComponentProps<typeof TextField>> = {}) => (
    <TextField
      ref={(node) => {
        inputs.current[field] = node
      }}
      label={label}
      value={values[field]}
      onChangeText={(value) => onChange(field, value)}
      error={errors[field]}
      editable={editable}
      returnKeyType={field === 'postcode' ? 'done' : 'next'}
      blurOnSubmit={field === 'postcode'}
      onSubmitEditing={() => next(field)}
      {...extra}
    />
  )

  return (
    <View style={styles.fields}>
      {text('line1', 'Address line 1', { autoComplete: 'address-line1', textContentType: 'streetAddressLine1' })}
      {text('line2', 'Address line 2 (optional)', { autoComplete: 'address-line2', textContentType: 'streetAddressLine2' })}
      {text('city', 'Town or city', { autoComplete: 'postal-address-locality', textContentType: 'addressCity' })}
      {text('region', 'County (optional)', { autoComplete: 'postal-address-region', textContentType: 'addressState' })}
      {text('postcode', 'Postcode', { autoComplete: 'postal-code', textContentType: 'postalCode', autoCapitalize: 'characters', autoCorrect: false })}
      <SelectField
        label="Country"
        options={countryOptions}
        value={values.countryCode || null}
        placeholder="Choose a country"
        onChange={(value) => onChange('countryCode', value)}
        error={errors.countryCode}
      />
      {text('accessNotes', `${notesLabel} (optional)`, {
        placeholder: notesPlaceholder,
        multiline: true,
        maxLength: ACCESS_NOTES_MAX,
        textAlignVertical: 'top',
        returnKeyType: 'default',
        blurOnSubmit: false,
        style: styles.notes,
      })}
    </View>
  )
})

const styles = StyleSheet.create({
  fields: {
    gap: space[4],
  },
  notes: {
    minHeight: 104,
    paddingTop: space[3],
    paddingBottom: space[3],
    lineHeight: 22,
    color: colors.text,
  },
})
