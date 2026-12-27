import { useAuth } from '@/src/contexts/AuthContexts'
import { Stack } from 'expo-router'

export const unstable_settings = {
    // Ensure any route can link back to `/`
    anchor: 'index'
}

export default function MoreLayout() {

    const { user } = useAuth()

    return (
        <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
            <Stack.Screen name="index" options={{ title: 'More' }}/>
            <Stack.Screen name="settings" options={{ title: 'Settings' }}/>

            {/* These close by themselves when the customer logs out. */}
            <Stack.Protected guard={user !== null}>
                <Stack.Screen name="order-history" options={{ title: 'Order history' }}/>
                <Stack.Screen name="account" options={{ title: 'Account' }}/>
            </Stack.Protected>
        </Stack>
    )
}
