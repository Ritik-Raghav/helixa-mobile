import React from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { Emblem } from '../components/brand/Emblem'
import { SignInScreen } from '../features/auth/screens/SignInScreen'
import { useSession } from '../features/auth/session/SessionContext'
import { SectionScreen } from '../features/app/screens/SectionScreen'
import { HomeScreen } from '../features/dashboard/screens/HomeScreen'
import { BookConsultationScreen } from '../features/consultations/screens/BookConsultationScreen'
import { PractitionerScreen } from '../features/consultations/screens/PractitionerScreen'
import { VideoVisitScreen } from '../features/consultations/screens/VideoVisitScreen'
import { ConversationScreen } from '../features/messages/screens/ConversationScreen'
import { MessagesScreen } from '../features/messages/screens/MessagesScreen'
import { NewMessageScreen } from '../features/messages/screens/NewMessageScreen'
import { AddressScreen } from '../features/profile/screens/AddressScreen'
import { CloseAccountScreen } from '../features/profile/screens/CloseAccountScreen'
import { EditContactScreen } from '../features/profile/screens/EditContactScreen'
import { PersonalDetailsScreen } from '../features/profile/screens/PersonalDetailsScreen'
import { PrivacyScreen } from '../features/profile/screens/PrivacyScreen'
import { ProfileScreen } from '../features/profile/screens/ProfileScreen'
import { RouteChangeScreen } from '../features/profile/screens/RouteChangeScreen'
import { SecurityScreen } from '../features/profile/screens/SecurityScreen'
import { ConsultationScreen } from '../features/consultations/screens/ConsultationScreen'
import { ConsultationsScreen } from '../features/consultations/screens/ConsultationsScreen'
import { BloodTestTrackingScreen } from '../features/orders/screens/BloodTestTrackingScreen'
import { OrdersScreen } from '../features/orders/screens/OrdersScreen'
import { RingTrackingScreen } from '../features/orders/screens/RingTrackingScreen'
import { ReportScreen } from '../features/results/screens/ReportScreen'
import { PlanScreen } from '../features/programmes/screens/PlanScreen'
import { ProgrammeScreen } from '../features/programmes/screens/ProgrammeScreen'
import { ProgrammesScreen } from '../features/programmes/screens/ProgrammesScreen'
import { ResultsScreen } from '../features/results/screens/ResultsScreen'
import { ScheduleItemScreen } from '../features/schedule/screens/ScheduleItemScreen'
import { ScheduleScreen } from '../features/schedule/screens/ScheduleScreen'
import { AssessmentScreen } from '../features/onboarding/assessment/screens/AssessmentScreen'
import { ConsentScreen } from '../features/onboarding/consent/screens/ConsentScreen'
import { DiagnosticsScreen } from '../features/onboarding/diagnostics/screens/DiagnosticsScreen'
import { CreateAccountScreen } from '../features/onboarding/account/screens/CreateAccountScreen'
import { RouteScreen } from '../features/onboarding/route/screens/RouteScreen'
import { PaymentScreen } from '../features/onboarding/payment/screens/PaymentScreen'
import { OnboardingStepScreen } from '../features/onboarding/screens/OnboardingStepScreen'
import { colors, fonts, radius, space, text } from '../theme/tokens'
import type { RootStackParamList } from './types'

const Stack = createNativeStackNavigator<RootStackParamList>()

export function RootNavigator() {
  const { session, retry } = useSession()

  if (session.status === 'loading') {
    return (
      <View style={styles.splash}>
        <Emblem size={56} />
        <ActivityIndicator color={colors.gold} style={styles.spinner} />
      </View>
    )
  }

  if (session.status === 'unreachable') {
    return (
      <View style={styles.splash} accessibilityRole="alert">
        <Emblem size={56} />
        <Text style={styles.offlineTitle}>Can't reach HELIXA</Text>
        <Text style={styles.offlineText}>Check your internet connection. You're still signed in.</Text>
        <Pressable accessibilityRole="button" onPress={retry} style={({ pressed }) => [styles.retry, pressed && styles.retryPressed]}>
          <Text style={styles.retryText}>Try again</Text>
        </Pressable>
      </View>
    )
  }

  const step = session.status === 'signed-in' ? session.onboarding.currentStep : null

  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false, animation: 'fade', contentStyle: { backgroundColor: colors.ivory } }}
    >
      {session.status === 'signed-out' ? (
        <>
          <Stack.Screen name="SignIn" component={SignInScreen} />
          <Stack.Screen name="CreateAccount" component={CreateAccountScreen} options={{ animation: 'slide_from_right' }} />
        </>
      ) : step === 'complete' ? (
        <>
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="Section" component={SectionScreen} options={{ animation: 'fade' }} />
          <Stack.Screen name="BloodTestTracking" component={BloodTestTrackingScreen} options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="Orders" component={OrdersScreen} />
          <Stack.Screen name="Consultations" component={ConsultationsScreen} />
          <Stack.Screen name="Consultation" component={ConsultationScreen} options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="Practitioner" component={PractitionerScreen} options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="BookConsultation" component={BookConsultationScreen} options={{ animation: 'slide_from_right' }} />
          <Stack.Screen
            name="VideoVisit"
            component={VideoVisitScreen}
            options={{ animation: 'slide_from_bottom', contentStyle: { backgroundColor: colors.tealPressed } }}
          />
          <Stack.Screen name="RingTracking" component={RingTrackingScreen} options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="Messages" component={MessagesScreen} />
          <Stack.Screen name="Conversation" component={ConversationScreen} options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="NewMessage" component={NewMessageScreen} options={{ animation: 'slide_from_bottom' }} />
          <Stack.Screen name="Profile" component={ProfileScreen} />
          <Stack.Screen name="PersonalDetails" component={PersonalDetailsScreen} options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="EditContact" component={EditContactScreen} options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="Address" component={AddressScreen} options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="Security" component={SecurityScreen} options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="Privacy" component={PrivacyScreen} options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="RouteChange" component={RouteChangeScreen} options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="CloseAccount" component={CloseAccountScreen} options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="Results" component={ResultsScreen} />
          <Stack.Screen name="Schedule" component={ScheduleScreen} />
          <Stack.Screen name="Programmes" component={ProgrammesScreen} />
          <Stack.Screen name="Programme" component={ProgrammeScreen} options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="Plan" component={PlanScreen} options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="ScheduleItem" component={ScheduleItemScreen} options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="Report" component={ReportScreen} options={{ animation: 'slide_from_right' }} />
        </>
      ) : step === 'route' ? (
        <Stack.Screen name="Route" component={RouteScreen} options={{ animation: 'slide_from_right' }} />
      ) : step === 'consent' ? (
        <Stack.Screen name="Consent" component={ConsentScreen} options={{ animation: 'slide_from_right' }} />
      ) : step === 'assessment' ? (
        <Stack.Screen name="Assessment" component={AssessmentScreen} options={{ animation: 'slide_from_right' }} />
      ) : step === 'diagnostics' ? (
        <>
          <Stack.Screen name="Diagnostics" component={DiagnosticsScreen} options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="Payment" component={PaymentScreen} options={{ animation: 'slide_from_right' }} />
        </>
      ) : (
        <Stack.Screen name="Onboarding" component={OnboardingStepScreen} options={{ animation: 'slide_from_right' }} />
      )}
    </Stack.Navigator>
  )
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.ivory,
  },
  spinner: {
    marginTop: space[6],
  },
  offlineTitle: {
    marginTop: space[5],
    fontFamily: fonts.sansSemiBold,
    fontSize: text.lg,
    color: colors.text,
  },
  offlineText: {
    marginTop: space[1],
    paddingHorizontal: space[8],
    textAlign: 'center',
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  retry: {
    height: 42,
    marginTop: space[5],
    paddingHorizontal: space[6],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.teal,
  },
  retryPressed: {
    opacity: 0.8,
  },
  retryText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.textOnTeal,
  },
})
