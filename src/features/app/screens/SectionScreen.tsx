import React from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { FadeIn } from '../../../components/ui/FadeIn'
import type { RootScreenProps } from '../../../navigation/types'
import { colors, fonts, radius, space, text } from '../../../theme/tokens'
import { AppShell } from '../components/AppShell'
import { navItem } from '../config/navigation'

/** Sections that are not in the app yet, like the website's SectionPlaceholder. */
export function SectionScreen({ route }: RootScreenProps<'Section'>) {
  const item = navItem(route.params.key)
  const Icon = item.icon

  return (
    <AppShell active={item.key}>
      <ScrollView contentContainerStyle={styles.content}>
        <FadeIn style={styles.header}>
          <Text style={styles.title} accessibilityRole="header">
            {item.label}
          </Text>
        </FadeIn>
        <FadeIn delay={100} style={styles.card}>
          <View style={styles.icon}>
            <Icon size={22} color={colors.gold} strokeWidth={1.5} />
          </View>
          <Text style={styles.body}>We're putting the finishing touches to this part of HELIXA.</Text>
        </FadeIn>
      </ScrollView>
    </AppShell>
  )
}

const styles = StyleSheet.create({
  content: {
    gap: space[5],
    padding: space[4],
    paddingTop: space[6],
  },
  header: {
    gap: space[2],
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 36,
    lineHeight: 45,
    color: colors.teal,
  },
  card: {
    alignItems: 'center',
    gap: space[3],
    padding: space[8],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.ivorySoft,
  },
  icon: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 26,
    backgroundColor: colors.goldTint,
  },
  body: {
    textAlign: 'center',
    alignSelf: 'stretch',
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 21,
    color: colors.textSecondary,
  },
})
