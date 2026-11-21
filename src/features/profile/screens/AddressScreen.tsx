import React, { useRef, useState } from 'react'
import { Alert as NativeAlert, Pressable, StyleSheet, Text } from 'react-native'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { ApiError } from '../../../lib/api/client'
import type { RootScreenProps } from '../../../navigation/types'
import { colors, fonts, text } from '../../../theme/tokens'
import { COUNTRY_OPTIONS, DEFAULT_COUNTRY } from '../../onboarding/account/model/countries'
import {
  initialAddress,
  SERVER_ADDRESS_FIELDS,
  toAddressPayload,
  validateAddress,
  type AddressErrors,
  type AddressField,
  type AddressValues,
} from '../../onboarding/diagnostics/model/addressForm'
import { removeAddress, saveAddress } from '../api/profileApi'
import { FormField, FormGroup, FormNotes, FormSelect, type FormInputHandle } from '../../../components/ui/form'
import { SubScreen } from '../components/SubScreen'
import type { AddressKind } from '../model/types'
import { setProfile, useProfile } from '../state/profileStore'

const KINDS: Record<AddressKind, { title: string; intro: string; notes: string; placeholder: string }> = {
  home: {
    title: 'Home address',
    intro: 'Where you live. It is used for home visits, such as your blood-test collection.',
    notes: 'Access notes',
    placeholder: 'e.g. Ring the buzzer for flat 3, lift to the second floor',
  },
  delivery: {
    title: 'Delivery address',
    intro: 'Where kits, your ring and any medication should be delivered, if this is not your home.',
    notes: 'Delivery notes',
    placeholder: 'e.g. Leave with the concierge on the ground floor',
  },
}

const COUNTRY_CODES = COUNTRY_OPTIONS.map((option) => option.value)

/** G47: edit (or remove) the home or delivery address. Orders already placed keep the address they were sent to. */
export function AddressScreen({ navigation, route }: RootScreenProps<'Address'>) {
  const { type } = route.params
  const kind = KINDS[type]
  const { state } = useProfile()
  const saved = state.status === 'ready' ? state.data.addresses[type] : null
  const [values, setValues] = useState<AddressValues>(() => initialAddress(saved, DEFAULT_COUNTRY, COUNTRY_CODES))
  const [errors, setErrors] = useState<AddressErrors>({})
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<'save' | 'remove' | null>(null)
  const inputs = useRef<Partial<Record<AddressField, FormInputHandle | null>>>({})
  const fieldProps = (name: AddressField) => ({
    ref: (node: FormInputHandle | null) => {
      inputs.current[name] = node
    },
    value: values[name],
    onChangeText: (value: string) => change(name, value),
    error: errors[name],
    editable: busy === null,
  })

  const change = (name: AddressField, value: string) => {
    setValues((current) => ({ ...current, [name]: value }))
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const save = async () => {
    setError(null)
    const found = validateAddress(values)
    setErrors(found)
    if (Object.keys(found).length) {
      const first = (['line1', 'line2', 'city', 'region', 'postcode', 'accessNotes'] as const).find((name) => found[name])
      if (first) inputs.current[first]?.focus()
      return
    }
    setBusy('save')
    try {
      setProfile(await saveAddress(type, toAddressPayload(values)))
      navigation.goBack()
    } catch (failure) {
      const serverField = failure instanceof ApiError && failure.field ? (SERVER_ADDRESS_FIELDS[`address.${failure.field}`] ?? SERVER_ADDRESS_FIELDS[failure.field]) : undefined
      if (failure instanceof ApiError && serverField) setErrors({ [serverField]: failure.message })
      else setError(failure instanceof ApiError && failure.kind !== 'http' ? "We couldn't reach HELIXA. Please check your connection." : "We couldn't save this address. Please try again.")
      setBusy(null)
    }
  }

  const remove = () =>
    NativeAlert.alert(`Remove your ${kind.title.toLowerCase()}?`, 'Orders already placed keep the address they were sent to.', [
      { text: 'Keep', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          setBusy('remove')
          setError(null)
          try {
            setProfile(await removeAddress(type))
            navigation.goBack()
          } catch {
            setError("We couldn't remove this address. Please try again.")
            setBusy(null)
          }
        },
      },
    ])

  return (
    <SubScreen title={kind.title}>
      <FormGroup footer={kind.intro}>
        <FormField label="Address" placeholder="Street and number" autoComplete="address-line1" returnKeyType="next" onSubmitEditing={() => inputs.current.line2?.focus()} {...fieldProps('line1')} />
        <FormField label="Line 2" placeholder="Flat, building (optional)" autoComplete="address-line2" returnKeyType="next" onSubmitEditing={() => inputs.current.city?.focus()} {...fieldProps('line2')} />
        <FormField label="Town or city" placeholder="Required" returnKeyType="next" onSubmitEditing={() => inputs.current.region?.focus()} {...fieldProps('city')} />
        <FormField label="County" placeholder="Optional" returnKeyType="next" onSubmitEditing={() => inputs.current.postcode?.focus()} {...fieldProps('region')} />
        <FormField label="Postcode" placeholder="Required" autoCapitalize="characters" autoComplete="postal-code" returnKeyType="done" {...fieldProps('postcode')} />
        <FormSelect
          label="Country"
          options={COUNTRY_OPTIONS}
          value={values.countryCode}
          onChange={(value) => change('countryCode', value)}
          error={errors.countryCode}
          disabled={busy !== null}
        />
      </FormGroup>
      <FormGroup footer="Saved for new orders and home visits. Orders already on their way keep the address they were sent to.">
        <FormNotes
          label={kind.notes}
          placeholder={kind.placeholder}
          maxLength={300}
          value={values.accessNotes}
          onChangeText={(value) => change('accessNotes', value)}
          error={errors.accessNotes}
          editable={busy === null}
        />
      </FormGroup>
      {error ? <Alert tone="error">{error}</Alert> : null}
      <Button onPress={save} loading={busy === 'save'} disabled={busy === 'remove'}>
        Save address
      </Button>
      {saved ? (
        <Pressable accessibilityRole="button" onPress={remove} disabled={busy !== null} hitSlop={8} style={styles.remove}>
          <Text style={styles.removeText}>{busy === 'remove' ? 'Removing…' : 'Remove this address'}</Text>
        </Pressable>
      ) : null}
    </SubScreen>
  )
}

const styles = StyleSheet.create({
  remove: {
    alignSelf: 'center',
    minHeight: 40,
    justifyContent: 'center',
  },
  removeText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.urgent,
  },
})
