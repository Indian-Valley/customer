import { useAuth } from '@/src/contexts/AuthContexts'
import { Stack } from 'expo-router'

export const unstable_settings = {
    // Ensure any route can link back to `/`
    anchor: 'index'
}

export default function OffersLayout() {

    const { user } = useAuth()

    return (
        <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
            <Stack.Screen name="index" options={{ title: 'Offers' }}/>
            <Stack.Protected guard={user !== null}>
                <Stack.Screen name="transactions" options={{ title: 'Points history' }}/>
            </Stack.Protected>
        </Stack>
    )
}
