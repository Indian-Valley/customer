import { useAuth } from '@/src/contexts/AuthContexts'
import { CANCEL, showDialog } from '@/src/utils/dialog'
import { useRouter } from 'expo-router'

/** Opens the checkout, or asks guests to sign in first. Browsing and filling a basket need no account. */
export default function useCheckout() {

    const { user } = useAuth()
    const router = useRouter()

    return () => {
        if (user?.customer_id) {
            router.navigate('/checkout') // unlike push, this only opens it once when the button is pressed twice
            return
        }
        showDialog({
            icon: 'account-outline',
            title: 'Sign in to order',
            text: 'Log in or create an account to place your order. We\'ll keep your basket for you.',
            actions: [
                { title: 'Log in', onPress: () => router.push('/login') },
                { title: 'Sign up', variant: 'soft', onPress: () => router.push('/signup') },
                CANCEL
            ]
        })
    }
}
