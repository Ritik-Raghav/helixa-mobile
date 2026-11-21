import React, { type ReactNode } from 'react'
import { Pressable, StatusBar, StyleSheet, Text, View } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ArrowLeft } from 'lucide-react-native'
import { KeyboardAwareScrollView } from '../../../components/ui/KeyboardAwareScrollView'
import { colors, fonts, space, text } from '../../../theme/tokens'

interface SubScreenProps {
  title: string
  children: ReactNode
}

/** A settings page: back arrow and centred title over a scrolling column that stays clear of the keyboard. */
export function SubScreen({ title, children }: SubScreenProps) {
  const insets = useSafeAreaInsets()
  const navigation = useNavigation()
  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => navigation.goBack()} hitSlop={10} style={styles.back}>
          <ArrowLeft size={21} color={colors.text} strokeWidth={1.8} />
        </Pressable>
        <Text style={styles.title} accessibilityRole="header" numberOfLines={1}>
          {title}
        </Text>
        <View style={styles.back} />
      </View>
      <KeyboardAwareScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space[8] }]}>
        {/* The scroll view wraps its content in one view, so the spacing between sections lives here. */}
        <View style={styles.sections}>{children}</View>
      </KeyboardAwareScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.ivory,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    paddingHorizontal: space[2],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  back: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fonts.sansSemiBold,
    fontSize: text.md + 1,
    color: colors.text,
  },
  content: {
    paddingHorizontal: space[4],
    paddingTop: space[5],
  },
  sections: {
    gap: space[6],
  },
})
