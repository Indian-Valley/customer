import { Stack } from 'expo-router';

export const unstable_settings = {
    // Ensure any route can link back to `/`
    initialRouteName: 'index',
};

export default function OffersLayout() {

    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" options={{ title: "Offers"}}/>
            <Stack.Screen name="transactions" options={{ animation: 'slide_from_bottom', title: "Points Transactions"}}/>

        </Stack>
    );
}