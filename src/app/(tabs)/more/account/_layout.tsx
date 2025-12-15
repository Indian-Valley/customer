import { Stack } from 'expo-router'


export default function AccountLayout() {

    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" options={{ animation: 'slide_from_right', title: 'Account' }}/>
            <Stack.Screen name="edit-data" options={{ presentation: 'modal', title: 'edit' }}/>
            <Stack.Screen name="change-password" options={{ presentation: 'modal', title: 'edit' }}/>
            <Stack.Screen name="delivery-address" options={{ animation: 'slide_from_right', title: 'edit' }}/>

        </Stack>
    )
}