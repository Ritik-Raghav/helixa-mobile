import React from 'react'
import {
  Image,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import LinearGradient from '../../../components/ui/LinearGradient'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Emblem } from '../../../components/brand/Emblem'
import { Wordmark } from '../../../components/brand/Wordmark'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { FadeIn } from '../../../components/ui/FadeIn'
import { KeyboardAwareScrollView } from '../../../components/ui/KeyboardAwareScrollView'
import type { RootScreenProps } from '../../../navigation/types'
import { colors, fonts, space, text } from '../../../theme/tokens'
import { type } from '../../../theme/typography'
import { SignInForm } from '../components/SignInForm'

const HERO = require('../../../assets/images/rhine-gorge.webp')

export function SignInScreen({ navigation }: RootScreenProps<'SignIn'>) {
  const insets = useSafeAreaInsets()

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />
      <KeyboardAwareScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + space[8] }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <Image source={HERO} style={styles.heroImage} resizeMode="cover" accessibilityIgnoresInvertColors />
          <LinearGradient
            colors={['rgba(19, 48, 47, 0.45)', 'rgba(19, 48, 47, 0)']}
            style={[styles.topScrim, { height: insets.top + 120 }]}
          />
          <LinearGradient
            colors={['rgba(246, 241, 234, 0)', 'rgba(246, 241, 234, 0.6)', colors.ivory]}
            locations={[0.35, 0.7, 1]}
            style={StyleSheet.absoluteFill}
          />
          <FadeIn delay={150} style={[styles.brand, { paddingTop: insets.top + space[6] }]}>
            <View style={styles.eyebrowRow}>
              <Emblem />
              <Text style={styles.eyebrow}>Preventive Medicine & Longevity</Text>
            </View>
          </FadeIn>
          <FadeIn delay={300} style={styles.story}>
            <Wordmark size="hero" />
            <Text style={styles.tagline}>Your Health. One Connected Journey.</Text>
            <View style={styles.rule} />
          </FadeIn>
        </View>

        <FadeIn delay={450} style={styles.cardWrap}>
          <Card accent>
            <View style={styles.header}>
              <Text style={type.eyebrow}>Member access</Text>
              <Text style={type.title}>Welcome back</Text>
              <Text style={type.description}>Sign in to follow your diagnostics, results and voyage.</Text>
            </View>
            <SignInForm />
          </Card>
          <View style={styles.join}>
            <Text style={styles.joinText}>New to HELIXA?</Text>
            <Button variant="secondary" onPress={() => navigation.navigate('CreateAccount')}>
              Create an account
            </Button>
          </View>
          <Text style={[type.finePrint, styles.disclaimer]}>
            HELIXA does not provide emergency care. In an emergency, call your local emergency number.
          </Text>
        </FadeIn>
      </KeyboardAwareScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.ivory,
  },
  scroll: {
    flexGrow: 1,
  },
  hero: {
    minHeight: 380,
    justifyContent: 'space-between',
  },
  heroImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  topScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  brand: {
    paddingHorizontal: space[5],
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
  },
  eyebrow: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xxs,
    letterSpacing: 2.6,
    textTransform: 'uppercase',
    color: colors.textOnTeal,
  },
  story: {
    paddingHorizontal: space[5],
    paddingBottom: space[6],
  },
  tagline: {
    marginTop: space[2],
    fontFamily: fonts.serifItalic,
    fontSize: 22,
    lineHeight: 28,
    color: colors.text,
  },
  rule: {
    width: 64,
    height: 1,
    marginTop: space[5],
    backgroundColor: colors.gold,
  },
  cardWrap: {
    paddingHorizontal: space[4],
    gap: space[5],
  },
  header: {
    gap: space[2],
    marginBottom: space[6],
  },
  join: {
    alignItems: 'center',
    gap: space[3],
    paddingTop: space[2],
  },
  joinText: {
    fontFamily: fonts.sans,
    fontSize: text.sm,
    color: colors.textSecondary,
  },
  disclaimer: {
    paddingHorizontal: space[2],
    textAlign: 'center',
  },
})
