import ApiManager from '@/src/apiManager/apiManager'
import { useAuth } from '@/src/contexts/AuthContexts'
import { useEffect, useState } from 'react'
import Toast from 'react-native-toast-message'

// The server starts everyone with these. Offers are only for customers who ask for them.
const DEFAULTS = { email_orders: true, email_offers: false, sms_orders: false, sms_offers: false }

/**
 * What the signed-in customer wants to be emailed and texted about. It's saved with their account,
 * so it's the same on all their devices. `preferences` is null for guests, and until it has loaded.
 */
export default function useContactPreferences() {

    const { user } = useAuth()
    const customerId = user?.customer_id

    const [preferences, setPreferences] = useState(null)
    const [available, setAvailable] = useState({ canEmail: false, canText: false })

    useEffect(() => {
        setPreferences(null)
        if (!customerId) return

        let current = true
        ApiManager.getNotificationPreferences()
            .then(res => {
                if (!res.success) throw new Error(res.error)
                if (!current) return
                const { preferences, ...channels } = res.data
                setPreferences(preferences)
                setAvailable(channels)
            })
            .catch(err => console.log('Failed to load the email and text settings', err))
        return () => { current = false }
    }, [customerId])

    // The switch moves straight away, and goes back if it couldn't be saved.
    const updatePreferences = async changes => {
        const before = Object.fromEntries(Object.keys(changes).map(name => [name, preferences[name]]))
        setPreferences(current => ({ ...current, ...changes }))
        try {
            const res = await ApiManager.saveNotificationPreferences(changes)
            if (!res.success) throw new Error(res.error)
        } catch (err) {
            console.log('Failed to save the email and text settings', err)
            setPreferences(current => ({ ...current, ...before }))
            Toast.show({ type: 'error', text1: 'That wasn\'t saved', text2: 'Please check your connection and try again.' })
        }
    }

    return {
        ...available,
        preferences: customerId? preferences : null, // straight away when they sign out
        updatePreferences,
        resetPreferences: () => preferences && updatePreferences(DEFAULTS)
    }
}
