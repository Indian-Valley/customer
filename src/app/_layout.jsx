import ErrorScreen from '@/src/components/screen/ErrorScreen'
import LoadingScreen from '@/src/components/screen/LoadingScreen'
import { AuthProvider, useAuth } from '@/src/contexts/AuthContexts'
import { SettingsProvider } from '@/src/contexts/SettingsContext'
import { ThemeProvider } from '@/src/contexts/ThemeContext'
// import useAppFonts from '@/src/hooks/useAppFonts'
import useAuthListener from '@/src/hooks/useAuthListener'

import useAppBootstrap from '@/src/hooks/useBootstrapApp'
import usePushNotifications from '@/src/hooks/usePushNotifications'
import useCustomerSSE from '@/src/hooks/useSSE'

import { store } from '@/src/store'
import { toastConfig } from '@/src/utils/toastConfig'

import { StripeProvider } from '@stripe/stripe-react-native'
import { Stack } from 'expo-router'

import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Toast from 'react-native-toast-message'
import { Provider } from 'react-redux'

const pkg = require('@/package.json')

export const unstable_settings = {
    // Ensure any route can link back to `/`
    anchor: 'index'
}

export default function _layout() {

    const { ready, error, publishableKey } = useAppBootstrap(pkg)
    // const fontsLoaded = useAppFonts()

    // console.log('server ready:', ready, ', error:', error, 'custom fonts:', fontsLoaded)

    if (error) return <ErrorScreen error={error}/>
    if (!ready) return <LoadingScreen/>
    // if (!fontsLoaded) return <LoadingScreen loadingText='Loading Assets...' />

    return (
        <Provider store={store}>
            <SettingsProvider>
                <ThemeProvider>
                    <StripeProvider merchantIdentifier="merchant.com.nexacommerce.indianvalley"
                                    publishableKey={publishableKey}>
                        <AuthProvider>
                            <MainLayout/>
                        </AuthProvider>
                    </StripeProvider>
                </ThemeProvider>
            </SettingsProvider>
        </Provider>
    )
}


function MainLayout() {

    const { user } = useAuth()
    const insets = useSafeAreaInsets()

    useAuthListener()
    useCustomerSSE(user)
    usePushNotifications(user)

    return (<>
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" options={{ title: 'index' }}/>
            <Stack.Screen name="welcome" options={{ title: 'welcome' }}/>
            <Stack.Screen name="login" options={{ title: 'login' }}/>
            <Stack.Screen name="signup" options={{ title: 'signup' }}/>

            <Stack.Screen name="(tabs)" options={{ headerShown: false }}/>

        </Stack>
        <Toast config={toastConfig} topOffset={insets.top}/>
    </>)
}

