import { Stack } from 'expo-router';

export default function OffersLayout() {

    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" options={{ title: "Offers"}}/>
            <Stack.Screen name="transactions" options={{ presentation: 'modal', title: "Points Transactions"}}/>

        </Stack>
    );
}