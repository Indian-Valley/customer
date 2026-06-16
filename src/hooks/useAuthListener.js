import { useRouter } from 'expo-router'
import { useEffect } from 'react'
import ApiManager from '@/src/apiManager/apiManager'
import { useAuth } from '@/src/contexts/AuthContexts'
import { supabase } from '@/src/lib/supabase'
import { Alert } from 'react-native'

export default function useAuthListener() {
    const { setAuth, setUserData, setUserDataLoading } = useAuth()
    const router = useRouter()

    useEffect(() => {
        const { data: listener } = supabase.auth.onAuthStateChange(

            async (_event, session) => {
                console.log(_event, session)
                if (!session) {
                    setAuth(null)
                    router.replace('/welcome')
                } else if (_event === 'INITIAL_SESSION' || _event === 'SIGNED_IN') {

                    setUserDataLoading(true)
                    setAuth(session.user)

                    const res = await ApiManager.getCustomerDetails(session.user.id)
                    if (res.success) {
                        setUserData({ ...res.data, ...session.user, customer_id: res.data.id })
                    } else {
                        console.log('error getting user details', res)
                        Alert.alert('Error getting user details', res.error)
                    }

                    setUserDataLoading(false)
                    router.replace('/home')
                } else if (_event === 'USER_UPDATED'){
                    // setUserDataLoading(true)
                    // setAuth(session.user)
                    //
                    // const res = await ApiManager.getCustomerDetails(session.user.id)
                    // if (res.success) {
                    //     setUserData({ ...res.data, ...session.user, customer_id: res.data.id })
                    // } else {
                    //     console.log('error getting user details', res)
                    // }
                    //
                    // setUserDataLoading(false)
                    //
                    // router.navigate('/home')
                }

            }
        )

        return () => listener.subscription.unsubscribe()
    }, [])
}