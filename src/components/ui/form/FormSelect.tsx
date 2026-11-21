import React, { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { ChevronDown } from 'lucide-react-native'
import { colors } from '../../../theme/tokens'
import { BottomSheet } from '../BottomSheet'
import { OptionList, type Option } from '../OptionList'
import { formStyles } from './formStyles'

interface FormSelectProps {
  label: string
  options: readonly Option[]
  value: string | null
  onChange: (value: string) => void
  placeholder?: string
  sheetTitle?: string
  error?: string | null
  disabled?: boolean
}

/** A row that opens a sheet to pick one option, e.g. a country. */
export function FormSelect({ label, options, value, onChange, placeholder = 'Choose', sheetTitle, error, disabled = false }: FormSelectProps) {
  const [open, setOpen] = useState(false)
  const selected = options.find((option) => option.value === value)
  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${selected?.label ?? placeholder}`}
        onPress={() => setOpen(true)}
        disabled={disabled}
        style={({ pressed }) => [formStyles.row, pressed && formStyles.pressed]}
      >
        <Text style={[formStyles.label, error ? formStyles.labelError : null]}>{label}</Text>
        <Text style={[formStyles.input, !selected && formStyles.placeholder]} numberOfLines={1}>
          {selected?.label ?? placeholder}
        </Text>
        <ChevronDown size={17} color={colors.textMuted} strokeWidth={1.8} />
      </Pressable>
      {error ? <Text style={[formStyles.note, formStyles.error]}>{error}</Text> : null}
      <BottomSheet visible={open} title={sheetTitle ?? label} onClose={() => setOpen(false)}>
        <OptionList
          options={options}
          selected={value}
          onSelect={(next) => {
            onChange(next)
            setOpen(false)
          }}
        />
      </BottomSheet>
    </View>
  )
}
