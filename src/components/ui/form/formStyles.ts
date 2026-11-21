import { StyleSheet } from 'react-native'
import { colors, fonts, space, text } from '../../../theme/tokens'

/** Width of the label column, so every value in a form lines up. */
export const LABEL_WIDTH = 104

/** Left edge of the value column inside a row, for notes and errors under it. */
export const VALUE_INSET = LABEL_WIDTH + space[3]

export const formStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: 50,
    paddingHorizontal: space[4],
  },
  pressed: {
    backgroundColor: colors.ivorySoft,
  },
  label: {
    width: LABEL_WIDTH,
    fontFamily: fonts.sansMedium,
    fontSize: text.sm,
    color: colors.text,
  },
  labelError: {
    color: colors.urgent,
  },
  input: {
    flex: 1,
    paddingVertical: space[3],
    paddingHorizontal: 0,
    fontFamily: fonts.sans,
    fontSize: text.md,
    color: colors.text,
  },
  readOnly: {
    color: colors.textSecondary,
  },
  placeholder: {
    color: colors.textMuted,
  },
  note: {
    paddingRight: space[4],
    paddingBottom: space[2],
    marginLeft: space[4] + VALUE_INSET,
    marginTop: -space[1],
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 16,
    color: colors.textMuted,
  },
  error: {
    color: colors.urgent,
  },
})
