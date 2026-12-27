import { Empty } from '@/src/components/ui/Feedback'
import { useTheme } from '@/src/contexts/ThemeContext'
import { StyleSheet, View } from 'react-native'

/** Shown instead of the app when it can't start. */
export default function ErrorScreen({ outdated, onRetry }) {

    const { backgroundStyle } = useTheme()

    return (
        <View style={[styles.page, backgroundStyle]}>
            {outdated? (
                <Empty icon="cellphone-arrow-down"
                       title="Time for an update"
                       text="This version of the app is too old to order with. Get the latest one from your app store."/>
            ) : (
                <Empty icon="wifi-off"
                       title="We can't reach the restaurant"
                       text="Check your connection and try again."
                       action={{ title: 'Try again', icon: 'refresh', onPress: onRetry }}/>
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    page: { flex: 1, justifyContent: 'center' }
})
