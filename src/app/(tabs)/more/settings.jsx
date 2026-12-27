import ThemeChoice from '@/src/components/settings/ThemeChoice'
import Card from '@/src/components/ui/Card'
import Group from '@/src/components/ui/Group'
import Row from '@/src/components/ui/Row'
import Screen from '@/src/components/ui/Screen'
import Text from '@/src/components/ui/Text'
import Toggle from '@/src/components/ui/Toggle'
import { useAuth } from '@/src/contexts/AuthContexts'
import { useSettings } from '@/src/contexts/SettingsContext'
import useContactPreferences from '@/src/hooks/useContactPreferences'
import useNotificationPermission from '@/src/hooks/useNotificationPermission'
import { CANCEL, showDialog } from '@/src/utils/dialog'
import { isMobile } from '@/src/utils/phone'

import { useRouter } from 'expo-router'
import { StyleSheet, View } from 'react-native'

const NOTIFICATIONS = [
    { key: 'notificationsOrderStatus', title: 'Order updates', subtitle: 'When your order is on its way or ready' },
    { key: 'notificationsOffers', title: 'Special offers', subtitle: 'Deals and events' },
    { key: 'notificationsOther', title: 'News', subtitle: 'New dishes and announcements' }
]

export default function SettingsScreen() {

    const router = useRouter()
    const { user } = useAuth()
    const { settings, updateSetting, resetSettings, askedAboutNotifications } = useSettings()
    const { canEmail, canText, preferences, updatePreferences, resetPreferences } = useContactPreferences()

    const { refused, ask } = useNotificationPermission(askedAboutNotifications)

    const reset = () => {
        resetSettings()
        resetPreferences()
    }

    const confirmReset = () => showDialog({
        icon: 'restore',
        tone: 'danger',
        title: 'Reset settings?',
        text: 'This puts everything on this page back to how it was at first.',
        actions: [{ title: 'Reset', variant: 'danger', onPress: reset }, CANCEL]
    })

    const preference = name => ({
        value: preferences[name],
        onValueChange: value => updatePreferences({ [name]: value }),
        style: styles.toggle
    })

    return (
        <Screen title="Settings" hasBack contentStyle={styles.page}>
            <View style={styles.group}>
                <Text variant="eyebrow" accessibilityRole="header" style={styles.groupTitle}>Appearance</Text>
                <Card><ThemeChoice/></Card>
            </View>

            <Group title="Notifications">
                <Toggle title="Allow notifications"
                        subtitle="Pop-ups on this device"
                        value={settings.notificationsEnabled}
                        onValueChange={value => updateSetting('notificationsEnabled', value)}
                        style={styles.toggle}/>
                {NOTIFICATIONS.map(({ key, title, subtitle }) => (
                    <Toggle key={key}
                            title={title}
                            subtitle={subtitle}
                            value={settings.notificationsEnabled && !!settings[key]}
                            disabled={!settings.notificationsEnabled}
                            onValueChange={value => updateSetting(key, value)}
                            style={styles.toggle}/>
                ))}
                {settings.notificationsEnabled && refused && (
                    <Row icon="bell-off-outline"
                         tone="danger"
                         title="Not allowed on this device"
                         subtitle="Tap to allow notifications from Indian Valley"
                         onPress={ask}/>
                )}
            </Group>

            {preferences && canEmail && (
                <Group title="Email">
                    <Toggle title="Order receipts" subtitle={`Sent to ${user.email}`} {...preference('email_orders')}/>
                    <Toggle title="Offers and news" subtitle="Deals, events and new dishes" {...preference('email_offers')}/>
                </Group>
            )}

            {preferences && canText && (
                <Group title="Text messages">
                    {isMobile(user.tel)? [
                        <Toggle key="orders" title="Order updates" subtitle="When your order is on its way or ready" {...preference('sms_orders')}/>,
                        <Toggle key="offers" title="Offers and news" subtitle="Deals, events and new dishes" {...preference('sms_offers')}/>
                    ] : (
                        <Row icon="cellphone-message"
                             title="Add your mobile number"
                             subtitle="To get order updates and offers by text"
                             onPress={() => router.push('/more/account/edit-data')}/>
                    )}
                </Group>
            )}

            <Group>
                <Row icon="restore" tone="danger" title="Reset settings" right={false} onPress={confirmReset}/>
            </Group>
        </Screen>
    )
}

const styles = StyleSheet.create({
    page: { gap: 24 },
    group: { gap: 8 },
    groupTitle: { marginLeft: 4 },
    toggle: { paddingHorizontal: 16, paddingVertical: 12 }
})
