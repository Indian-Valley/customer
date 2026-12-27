import { ChoiceRow } from '@/src/components/ui/Choice'
import { NOTIFICATION_CHOICES } from '@/src/constants/notificationChoices'
import { useSettings } from '@/src/contexts/SettingsContext'
import useNotificationPermission from '@/src/hooks/useNotificationPermission'
import { tick } from '@/src/utils/haptics'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

const PAUSE = 450 // so the choice can be seen to change before the phone's question covers it

/**
 * All or some notifications, or none. Choosing any brings up the phone's own question, unless it's
 * been answered before. `onChange` gets the choice.
 */
export default function NotificationChoice({ choice, onChange }) {

    const { chooseNotifications } = useSettings()
    const [asked, setAsked] = useState(false)
    const { refused, ask } = useNotificationPermission(asked)

    const choose = async next => {
        tick()
        onChange(next)
        chooseNotifications(next)
        // Someone who has said no isn't asked again, unless they tap the choice that says it's blocked.
        if (!next.settings.notificationsEnabled || (refused && next !== choice)) return
        if (!refused) await new Promise(resolve => setTimeout(resolve, PAUSE))
        await ask()
        setAsked(true)
    }

    return (
        <View style={styles.choices} accessibilityRole="radiogroup">
            {NOTIFICATION_CHOICES.map(option => {
                const selected = option === choice
                const blocked = selected && refused && option.settings.notificationsEnabled
                return (
                    <ChoiceRow key={option.title}
                               icon={blocked? 'bell-alert-outline' : option.icon}
                               tone={blocked? 'gold' : undefined}
                               title={option.title}
                               subtitle={blocked? 'Blocked in settings. Tap to allow' : option.subtitle}
                               selected={selected}
                               raised
                               onPress={() => choose(option)}/>
                )
            })}
        </View>
    )
}

const styles = StyleSheet.create({
    choices: { gap: 8 }
})
