import React from 'react'
import { StyleSheet, View } from 'react-native'
import { space } from '../../../theme/tokens'
import { Checkbox } from '../Checkbox'

interface FormCheckProps {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  invalid?: boolean
}

/** A checkbox statement as a row of a form group. */
export function FormCheck(props: FormCheckProps) {
  return (
    <View style={styles.row}>
      <Checkbox {...props} />
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: space[4],
    paddingVertical: space[1],
  },
})
