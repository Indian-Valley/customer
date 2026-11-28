import { Stack } from 'expo-router'

export const unstable_settings = {
    // Ensure any route can link back to `/`
    initialRouteName: 'index',
};

export default function AccountLayout() {

    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" options={{ animation: 'slide_from_right', title: 'Account' }}/>
            <Stack.Screen name="edit-data" options={{ animation: 'slide_from_right', title: 'Edit Data' }}/>
            <Stack.Screen name="change-password" options={{ animation: 'slide_from_right', title: 'Change Password' }}/>
            <Stack.Screen name="delivery-address" options={{ animation: 'slide_from_right', title: 'Addresses' }}/>

        </Stack>
    )
}