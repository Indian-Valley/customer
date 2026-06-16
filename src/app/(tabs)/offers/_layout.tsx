import { Stack } from 'expo-router';

export const unstable_settings = {
    // Ensure any route can link back to `/`
    initialRouteName: 'index',
};

export default function OffersLayout() {

    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" options={{ title: "Offers"}}/>
            <Stack.Screen name="transactions" options={{ presentation: 'modal', title: "Points Transactions"}}/>

        </Stack>
    );
}