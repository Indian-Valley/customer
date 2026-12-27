import { Stack } from 'expo-router'

export const unstable_settings = {
    // Ensure any route can link back to `/`
    anchor: 'index',
};

export default function AccountLayout() {

    return (
        <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
            <Stack.Screen name="index" options={{ title: 'Account' }}/>
            <Stack.Screen name="edit-data" options={{ title: 'Personal details' }}/>
            <Stack.Screen name="change-password" options={{ title: 'Change password' }}/>
            <Stack.Screen name="delivery-address" options={{ title: 'Delivery addresses' }}/>
        </Stack>
    )
}