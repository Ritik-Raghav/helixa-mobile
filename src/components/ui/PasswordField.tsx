import React, { forwardRef, useState } from 'react'
import { Pressable, StyleSheet } from 'react-native'
import { Eye, EyeOff } from 'lucide-react-native'
import { colors, space } from '../../theme/tokens'
import { TextField, type TextFieldProps, type TextInputHandle } from './TextField'

type PasswordFieldProps = Omit<TextFieldProps, 'secureTextEntry' | 'trailing'>

export const PasswordField = forwardRef<TextInputHandle, PasswordFieldProps>(function PasswordFieldInner(props, ref) {
  const [visible, setVisible] = useState(false)
  const Icon = visible ? EyeOff : Eye

  return (
    <TextField
      ref={ref}
      {...props}
      secureTextEntry={!visible}
      autoCapitalize="none"
      autoCorrect={false}
      trailing={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={visible ? 'Hide password' : 'Show password'}
          hitSlop={8}
          onPress={() => setVisible((value) => !value)}
          style={styles.toggle}
        >
          <Icon size={18} color={colors.textSecondary} strokeWidth={1.8} />
        </Pressable>
      }
    />
  )
})

const styles = StyleSheet.create({
  toggle: {
    width: 44,
    height: 44,
    marginRight: space[1],
    alignItems: 'center',
    justifyContent: 'center',
  },
})
