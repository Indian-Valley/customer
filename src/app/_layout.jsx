import Shower from '@/src/components/fun/Shower'
import ErrorScreen from '@/src/components/screen/ErrorScreen'
import LoadingScreen from '@/src/components/screen/LoadingScreen'
import Dialogs from '@/src/components/ui/Dialog'
import { AuthProvider, useAuth } from '@/src/contexts/AuthContexts'
import { LayoutProvider, useWindowLayout } from '@/src/contexts/LayoutContext'
import { SettingsProvider } from '@/src/contexts/SettingsContext'
import { ThemeProvider, useTheme } from '@/src/contexts/ThemeContext'
import useAuthListener from '@/src/hooks/useAuthListener'

import useAppBootstrap from '@/src/hooks/useBootstrapApp'
import usePushNotifications from '@/src/hooks/usePushNotifications'
import useCustomerSSE from '@/src/hooks/useSSE'

import { store } from '@/src/store'
import { toastConfig } from '@/src/utils/toastConfig'

import { StripeProvider } from '@stripe/stripe-react-native'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'

import Toast from 'react-native-toast-message'
import { Provider } from 'react-redux'

export const unstable_settings = {
    // Ensure any route can link back to `/`
    anchor: 'index'
}

export default function RootLayout() {
    return (
        <Provider store={store}>
            <SettingsProvider>
                <ThemeProvider>
                    <LayoutProvider>
                        <ThemedStatusBar/>
                        <App/>
                        <Shower/>
                        <Dialogs/>
                    </LayoutProvider>
                </ThemeProvider>
            </SettingsProvider>
        </Provider>
    )
}

function ThemedStatusBar() {
    const { colors } = useTheme()
    return <StatusBar style={colors.statusBar}/>
}

function App() {

    const { publishableKey, problem, retry } = useAppBootstrap()

    if (problem) return <ErrorScreen outdated={problem === 'outdated'} onRetry={retry}/>
    if (!publishableKey) return <LoadingScreen text="Connecting…"/>

    return (
        <StripeProvider merchantIdentifier="merchant.com.nexacommerce.indianvalley"
                        publishableKey={publishableKey}>
            <AuthProvider>
                <MainLayout/>
            </AuthProvider>
        </StripeProvider>
    )
}

function MainLayout() {

    const { user } = useAuth()
    const { colors } = useTheme()
    const { insets } = useWindowLayout()

    useAuthListener()
    useCustomerSSE(user)
    usePushNotifications(user)

    // On iPhone the screens decide the colour of the clock and battery, not <StatusBar>. If they
    // aren't told, they go by the phone's theme, which may not be the one chosen in the app.
    return (<>
        <Stack screenOptions={{ headerShown: false, statusBarStyle: colors.statusBar }}>
            <Stack.Screen name="index" options={{ title: 'index' }}/>
            <Stack.Screen name="welcome" options={{ title: 'welcome' }}/>
            <Stack.Screen name="login" options={{ title: 'login' }}/>
            <Stack.Screen name="signup" options={{ title: 'signup' }}/>
            <Stack.Screen name="checkout" options={{ title: 'checkout' }}/>

            <Stack.Screen name="(tabs)" options={{ headerShown: false }}/>

        </Stack>
        <Toast config={toastConfig} topOffset={insets.top + 8}/>
    </>)
}
