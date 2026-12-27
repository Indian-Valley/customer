import { useAuth } from '@/src/contexts/AuthContexts'
import { useRouter } from 'expo-router'
import { Alert } from 'react-native'

/** Opens the checkout, or asks guests to sign in first. Browsing and filling a basket need no account. */
export default function useCheckout() {

    const { user } = useAuth()
    const router = useRouter()

    return () => {
        if (user?.customer_id) {
            router.navigate('/checkout') // unlike push, this only opens it once when the button is pressed twice
            return
        }
        Alert.alert('Sign in to order', 'Log in or create an account to place your order. We\'ll keep your basket for you.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Sign up', onPress: () => router.push('/signup') },
            { text: 'Log in', onPress: () => router.push('/login') }
        ])
    }
}
