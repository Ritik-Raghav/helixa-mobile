import React, { useState } from 'react'
import { Pressable, StyleSheet, Text } from 'react-native'
import { ChevronDown } from 'lucide-react-native'
import { colors, fonts, space } from '../../theme/tokens'
import { BottomSheet } from './BottomSheet'
import { FieldShell } from './FieldShell'
import { OptionList, type Option } from './OptionList'
import { controlStyles } from './TextField'

interface SelectFieldProps {
  label: string
  sheetTitle?: string
  options: readonly Option[]
  value: string | null
  placeholder: string
  onChange: (value: string) => void
  error?: string
}

export function SelectField({ label, sheetTitle, options, value, placeholder, onChange, error }: SelectFieldProps) {
  const [open, setOpen] = useState(false)
  const selected = options.find((option) => option.value === value)

  return (
    <FieldShell label={label} error={error}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${selected?.label ?? placeholder}`}
        onPress={() => setOpen(true)}
        style={[controlStyles.control, open && controlStyles.focused, Boolean(error) && controlStyles.invalid, styles.trigger]}
      >
        <Text style={[styles.value, !selected && styles.placeholder]} numberOfLines={1}>
          {selected?.label ?? placeholder}
        </Text>
        <ChevronDown size={18} color={open ? colors.gold : colors.textSecondary} />
      </Pressable>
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
    </FieldShell>
  )
}

const styles = StyleSheet.create({
  trigger: {
    justifyContent: 'space-between',
    paddingHorizontal: space[4],
  },
  value: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 16,
    color: colors.text,
  },
  placeholder: {
    color: colors.textMuted,
  },
})
