import { NOTIFICATION_CHOICES } from '@/src/constants/notificationChoices'
import { useSettings } from '@/src/contexts/SettingsContext'
import { showDialog } from '@/src/utils/dialog'
import { registerForPush, unregisterFromPush } from '@/src/utils/pushNotifications'
import * as Notifications from 'expo-notifications'
import { useRouter } from 'expo-router'
import { useEffect } from 'react'

// Keeps this phone registered for the push notifications the signed-in customer has chosen.
export default function usePushNotifications(user) {
    const router = useRouter()
    const { settings, settingsLoaded, askedAboutNotifications: asked, chooseNotifications } = useSettings()

    const customerId = user?.customer_id

    // Most people choose during the welcome slides. Anyone who skipped them is asked once they've signed in.
    useEffect(() => {
        if (!customerId || !settingsLoaded || asked !== false) return
        showDialog({
            icon: 'bell-ring-outline',
            title: 'Stay up to date?',
            text: 'We can tell you when your order is on its way, and send you offers and news. You can change this at any time in Settings.',
            needed: true,
            actions: NOTIFICATION_CHOICES.map(choice => ({
                title: choice.title,
                variant: choice.settings.notificationsEnabled? 'soft' : 'plain',
                onPress: () => chooseNotifications(choice)
            }))
        })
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
