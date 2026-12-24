import { useSettings } from '@/src/contexts/SettingsContext'
import { get, save } from '@/src/storage'
import { registerForPush, unregisterFromPush } from '@/src/utils/pushNotifications'
import * as Notifications from 'expo-notifications'
import { useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import { Alert } from 'react-native'

const ASKED_KEY = 'askedAboutNotifications'

// Keeps this phone registered for the push notifications the signed-in customer has chosen.
export default function usePushNotifications(user) {
    const router = useRouter()
    const { settings, settingsLoaded, updateSettings } = useSettings()
    const [asked, setAsked] = useState(null) // null until read from storage

    const customerId = user?.customer_id

    useEffect(() => {
        get(ASKED_KEY).then(value => setAsked(value === true))
    }, [])

    // Ask once. Offers are marketing, so customers must actively choose them (App Store 4.5.4), and
    // can change their mind in Settings.
    useEffect(() => {
        if (!customerId || !settingsLoaded || asked !== false) return

        const choose = (changes) => {
            updateSettings(changes)
            save(ASKED_KEY, true)
            setAsked(true)
        }

        Alert.alert(
            'Stay up to date?',
            'We can notify you about your orders, and send you offers and news from Indian Valley. You can change this at any time in Settings.',
            [
                {
                    text: 'Orders and offers',
                    onPress: () => choose({ notificationsEnabled: true, notificationsOrderStatus: true, notificationsOffers: true, notificationsOther: true })
                },
                {
                    text: 'Orders only',
                    onPress: () => choose({ notificationsEnabled: true, notificationsOrderStatus: true, notificationsOffers: false, notificationsOther: false })
                },
                {
                    text: 'Not now',
                    style: 'cancel',
                    onPress: () => choose({ notificationsEnabled: false, notificationsOffers: false, notificationsOther: false })
                }
            ],
            { cancelable: false }
        )
    }, [customerId, settingsLoaded, asked])

    const { notificationsEnabled, notificationsOrderStatus, notificationsOffers, notificationsOther } = settings

    useEffect(() => {
        if (!customerId || !settingsLoaded || !asked) return

        const sync = notificationsEnabled?
                     registerForPush({
                         orderUpdates: notificationsOrderStatus,
                         offers: notificationsOffers,
                         other: notificationsOther
                     }) :
                     unregisterFromPush()

        // Not fatal: everything still arrives inside the app.
        sync.catch(err => console.log('Push notifications are not available', err))
    }, [customerId, settingsLoaded, asked, notificationsEnabled, notificationsOrderStatus, notificationsOffers, notificationsOther])

    // Tapping a post opens the notification list; tapping an order update opens Home, which lists live orders.
    useEffect(() => {
        const subscription = Notifications.addNotificationResponseReceivedListener(({ notification }) => {
            const isOrder = notification.request.content.data?.type === 'ORDER_STATUS_UPDATE'
            router.navigate({ pathname: '/home', params: isOrder? {} : { inbox: String(Date.now()) } })
        })
        return () => subscription.remove()
    }, [])
}
