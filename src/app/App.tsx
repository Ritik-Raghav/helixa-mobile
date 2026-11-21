import React from 'react'
import { StatusBar } from 'react-native'
import { DefaultTheme, NavigationContainer } from '@react-navigation/native'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { SessionProvider } from '../features/auth/session/SessionProvider'
import { RootNavigator } from '../navigation/RootNavigator'
import { colors } from '../theme/tokens'

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
})

const theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.ivory, primary: colors.teal, card: colors.ivory, text: colors.text },
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <QueryClientProvider client={queryClient}>
        <SessionProvider>
          <NavigationContainer theme={theme}>
            <RootNavigator />
          </NavigationContainer>
        </SessionProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  )
}
