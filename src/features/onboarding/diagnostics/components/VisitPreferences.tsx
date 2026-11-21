import React, { useMemo } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { CircleAlert } from 'lucide-react-native'
import { ChoicePills } from '../../../../components/ui/ChoicePills'
import { SelectField } from '../../../../components/ui/SelectField'
import { colors, fonts, space, text } from '../../../../theme/tokens'
import { TIME_SLOT_OPTIONS } from '../model/content'
import type { TimeSlot } from '../model/types'
import { EARLIEST_VISIT_DAYS, formatVisitDate, isoDateFromToday, LATEST_VISIT_DAYS, LONGEST_WINDOW_DAYS, type VisitErrors, type VisitValues } from '../model/visit'

interface VisitPreferencesProps {
  values: VisitValues
  errors: VisitErrors
  onChange: (change: Partial<VisitValues>) => void
}

/** Home visits only: the window and time of day that suit the guest. */
export function VisitPreferences({ values, errors, onChange }: VisitPreferencesProps) {
  const dates = useMemo(
    () =>
      Array.from({ length: LATEST_VISIT_DAYS - EARLIEST_VISIT_DAYS + 1 }, (_, i) => {
        const iso = isoDateFromToday(EARLIEST_VISIT_DAYS + i)
        return { value: iso, label: formatVisitDate(iso) }
      }),
    [],
  )
  const toOptions = values.preferredFrom ? dates.filter((d) => d.value >= values.preferredFrom) : dates

  return (
    <View style={styles.wrapper}>
      <View style={styles.head}>
        <Text style={styles.title}>Preferred visit window</Text>
        <Text style={styles.hint}>
          {`Up to ${LONGEST_WINDOW_DAYS} days, starting at least ${EARLIEST_VISIT_DAYS} days from today. The laboratory confirms the exact appointment.`}
        </Text>
      </View>
      <View style={styles.dates}>
        <View style={styles.date}>
          <SelectField
            label="From"
            sheetTitle="First date that suits you"
            options={dates}
            value={values.preferredFrom || null}
            placeholder="Choose"
            onChange={(from) => onChange({ preferredFrom: from, preferredTo: values.preferredTo && values.preferredTo < from ? '' : values.preferredTo })}
            error={errors.preferredFrom}
          />
        </View>
        <View style={styles.date}>
          <SelectField
            label="To"
            sheetTitle="Last date that suits you"
            options={toOptions}
            value={values.preferredTo || null}
            placeholder="Choose"
            onChange={(to) => onChange({ preferredTo: to })}
            error={errors.preferredTo}
          />
        </View>
      </View>
      <View style={styles.head}>
        <Text style={styles.label}>Time of day</Text>
        <ChoicePills
          options={TIME_SLOT_OPTIONS}
          selected={values.preferredTimeSlot ? [values.preferredTimeSlot] : []}
          onChange={([slot]) => onChange({ preferredTimeSlot: slot as TimeSlot })}
          invalid={Boolean(errors.preferredTimeSlot)}
        />
        {errors.preferredTimeSlot ? (
          <View style={styles.error}>
            <CircleAlert size={14} color={colors.urgent} />
            <Text style={styles.errorText}>{errors.preferredTimeSlot}</Text>
          </View>
        ) : null}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    gap: space[4],
    paddingTop: space[4],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  head: {
    gap: space[2],
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 20,
    color: colors.teal,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  dates: {
    flexDirection: 'row',
    gap: space[3],
  },
  date: {
    flex: 1,
  },
  label: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xxs,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.text,
  },
  error: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  errorText: {
    fontFamily: fonts.sansMedium,
    fontSize: text.xs,
    color: colors.urgent,
  },
})
