import { usePathname, useRouter } from 'expo-router'
import { useEffect, useRef } from 'react'
import ApiManager from '@/src/apiManager/apiManager'
import { useAuth } from '@/src/contexts/AuthContexts'
import { supabase } from '@/src/lib/supabase'
import { get, WELCOME_SEEN_KEY } from '@/src/storage'
import { showDialog } from '@/src/utils/dialog'

const AUTH_SCREENS = ['/login', '/signup']

export default function useAuthListener() {
    const { setAuth, setUserData, setUserDataLoading } = useAuth()
    const router = useRouter()

    // The listener below is registered once, so read the current path through a ref
    // rather than capturing a stale value in the closure.
    const pathname = usePathname()
    const pathnameRef = useRef(pathname)
    pathnameRef.current = pathname

    const loadCustomer = async authUser => {
        setUserDataLoading(true)
        try {
            const res = await ApiManager.getCustomerDetails(authUser.id)
            if (!res.success) throw new Error(res.error)
            setUserData({ ...res.data, ...authUser, customer_id: res.data.id })
        } catch (err) {
            console.log('Failed to load the customer', err)
            showDialog({
                icon: 'wifi-off',
                tone: 'danger',
                title: 'We couldn\'t load your account',
                text: 'Please check your connection and try again.',
                actions: [
                    { title: 'Try again', onPress: () => loadCustomer(authUser) },
                    { title: 'Not now', variant: 'plain' }
                ]
            })
        } finally {
            setUserDataLoading(false)
        }
    }

    useEffect(() => {
        const { data: listener } = supabase.auth.onAuthStateChange(

            async (_event, session) => {
                if (!session) {
                    // Signed out, or first launch with no account: browse the app as a guest.
                    // Account-only features (checkout, order history, rewards balance) prompt to sign in.
                    setAuth(null)
                    setUserDataLoading(false)
                    if (_event === 'INITIAL_SESSION') {
                        // First launch: show the welcome slides once, then go straight to Home.
                        const seenWelcome = await get(WELCOME_SEEN_KEY)
                        router.replace(seenWelcome? '/home' : '/welcome')
                    } else if (_event === 'SIGNED_OUT') {
                        router.replace('/home')
                    }
                } else if (_event === 'INITIAL_SESSION' || _event === 'SIGNED_IN') {

                    setAuth(session.user)
                    await loadCustomer(session.user)

                    if (_event === 'INITIAL_SESSION') {
                        router.replace('/home')
                    } else if (AUTH_SCREENS.includes(pathnameRef.current)) {
                        // Signed in from the login/sign-up screens: return the guest to where they
                        // were (e.g. the menu with their basket) instead of resetting to Home.
                        router.dismissAll()
                    }
                }
            }
        )

        return () => listener.subscription.unsubscribe()
    }, [])
}
