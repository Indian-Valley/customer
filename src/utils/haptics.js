import * as Haptics from 'expo-haptics'
import { Platform } from 'react-native'

// Little taps you can feel. Nothing depends on them, so a device without them just does nothing.
const feel = (ios, android) => () => {
    (Platform.OS === 'android'? Haptics.performAndroidHapticsAsync(android) : ios()).catch(() => {})
}

const { ImpactFeedbackStyle, NotificationFeedbackType, AndroidHaptics } = Haptics

/** Moving on to the next page, or choosing something. */
export const tick = feel(() => Haptics.selectionAsync(), AndroidHaptics.Clock_Tick)

/** Something landing. */
export const bump = feel(() => Haptics.impactAsync(ImpactFeedbackStyle.Medium), AndroidHaptics.Context_Click)

/** Good news. */
export const cheer = feel(() => Haptics.notificationAsync(NotificationFeedbackType.Success), AndroidHaptics.Confirm)
