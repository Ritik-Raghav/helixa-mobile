import React from 'react'
import { BottomSheet } from './BottomSheet'
import { ChoiceGrid } from './ChoiceGrid'
import { daysIn, MONTHS, type DatePart, type DateParts } from './dateParts'
import { OptionList } from './OptionList'

const TITLES: Record<DatePart, string> = { day: 'Day', month: 'Month', year: 'Year of birth' }

const MONTH_OPTIONS = MONTHS.map((name, index) => ({ value: String(index + 1), label: name }))

interface DatePartSheetProps {
  /** The part being chosen, or null when the sheet is closed. */
  part: DatePart | null
  value: DateParts
  /** Youngest and oldest allowed ages, which set the year list. */
  minAge: number
  maxAge: number
  onSelect: (part: DatePart, value: number) => void
  onClose: () => void
}

/** A sheet for one part of a date of birth: a day grid, a month list or a year grid. */
export function DatePartSheet({ part, value, minAge, maxAge, onSelect, onClose }: DatePartSheetProps) {
  const thisYear = new Date().getFullYear()
  const days = Array.from({ length: daysIn(value.month, value.year) }, (_, index) => index + 1)
  const years = Array.from({ length: maxAge - minAge + 1 }, (_, index) => thisYear - minAge - index)

  return (
    <BottomSheet visible={part !== null} title={part ? TITLES[part] : ''} onClose={onClose}>
      {part === 'day' ? <ChoiceGrid label="Day" columns={7} values={days} selected={value.day} onSelect={(day) => onSelect('day', day)} /> : null}
      {part === 'month' ? (
        <OptionList
          options={MONTH_OPTIONS}
          selected={value.month ? String(value.month) : null}
          onSelect={(month) => onSelect('month', Number(month))}
        />
      ) : null}
      {part === 'year' ? <ChoiceGrid label="Year" columns={4} values={years} selected={value.year} onSelect={(year) => onSelect('year', year)} /> : null}
    </BottomSheet>
  )
}
