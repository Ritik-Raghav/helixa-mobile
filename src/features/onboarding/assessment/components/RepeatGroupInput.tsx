import React from 'react'
import { LayoutAnimation, Pressable, StyleSheet, Text, View } from 'react-native'
import { Plus, Trash2 } from 'lucide-react-native'
import { SelectField } from '../../../../components/ui/SelectField'
import { TextField } from '../../../../components/ui/TextField'
import { colors, fonts, radius, space, text } from '../../../../theme/tokens'
import type { RepeatField, RepeatItem } from '../model/types'
import { MonthField } from './MonthField'

interface RepeatGroupInputProps {
  itemLabel: string
  addLabel: string
  maxItems?: number
  fields: readonly RepeatField[]
  value: readonly RepeatItem[]
  onChange: (value: RepeatItem[]) => void
  showErrors: boolean
}

const animate = () => LayoutAnimation.configureNext(LayoutAnimation.create(280, 'easeInEaseOut', 'opacity'))

/** Repeatable entries (medications, symptoms). Always shows at least one blank entry to start from. */
export function RepeatGroupInput({ itemLabel, addLabel, maxItems = 20, fields, value, onChange, showErrors }: RepeatGroupInputProps) {
  const items = value.length ? value : [{}]

  const updateField = (index: number, fieldId: string, fieldValue: string) =>
    onChange(items.map((item, i) => (i === index ? { ...item, [fieldId]: fieldValue } : item)))

  const removeItem = (index: number) => {
    animate()
    onChange(items.filter((_, i) => i !== index))
  }

  const addItem = () => {
    animate()
    onChange([...items, {}])
  }

  const renderField = (field: RepeatField, item: RepeatItem, index: number) => {
    const fieldValue = item[field.id] ?? ''
    const error = showErrors && field.required && !fieldValue.trim() ? 'Required' : undefined
    const label = field.required ? field.label : `${field.label} (optional)`

    if (field.type === 'select') {
      return (
        <SelectField
          key={field.id}
          label={label}
          sheetTitle={field.label}
          options={field.options}
          value={fieldValue || null}
          placeholder="Choose…"
          onChange={(next) => updateField(index, field.id, next)}
          error={error}
        />
      )
    }
    if (field.type === 'month') {
      return (
        <MonthField key={field.id} label={label} value={fieldValue} onChange={(next) => updateField(index, field.id, next)} error={error} />
      )
    }
    return (
      <TextField
        key={field.id}
        label={label}
        value={fieldValue}
        onChangeText={(next) => updateField(index, field.id, next)}
        maxLength={field.maxLength}
        placeholder={field.placeholder === 'Optional' ? undefined : field.placeholder}
        autoCapitalize="sentences"
        error={error}
      />
    )
  }

  return (
    <View style={styles.group}>
      {items.map((item, index) => (
        <View key={index} style={styles.item}>
          <View style={styles.itemHeader}>
            <Text style={styles.itemTitle}>{`${itemLabel} ${String(index + 1).padStart(2, '0')}`}</Text>
            {items.length > 1 && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remove ${itemLabel.toLowerCase()} ${index + 1}`}
                onPress={() => removeItem(index)}
                hitSlop={8}
                style={styles.remove}
              >
                <Trash2 size={14} color={colors.textSecondary} />
                <Text style={styles.removeText}>Remove</Text>
              </Pressable>
            )}
          </View>
          {fields.map((field) => renderField(field, item, index))}
        </View>
      ))}
      <Pressable
        accessibilityRole="button"
        onPress={addItem}
        disabled={items.length >= maxItems}
        style={({ pressed }) => [styles.add, pressed && styles.addPressed, items.length >= maxItems && styles.addDisabled]}
      >
        <Plus size={16} color={colors.teal} strokeWidth={2} />
        <Text style={styles.addText}>{addLabel}</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  group: {
    gap: space[3],
  },
  item: {
    gap: space[4],
    padding: space[4],
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radius.lg,
    backgroundColor: colors.ivorySoft,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemTitle: {
    fontFamily: fonts.sansBold,
    fontSize: text.xxs,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.goldHover,
  },
  remove: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
  },
  removeText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xs,
    color: colors.textSecondary,
  },
  add: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[2],
    minHeight: 48,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.goldLight,
    borderRadius: radius.lg,
  },
  addPressed: {
    backgroundColor: colors.goldTint,
  },
  addDisabled: {
    opacity: 0.4,
  },
  addText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.teal,
  },
})
