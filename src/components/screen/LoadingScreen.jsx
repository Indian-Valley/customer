import Text from '@/src/components/ui/Text'
import { useTheme } from '@/src/contexts/ThemeContext'
import { ActivityIndicator, Image, Platform, StyleSheet, View } from 'react-native'

// The same as the splash screen's, in app.json. Android cuts splash screen logos to a circle, so
// there it has to be smaller.
const LOGO_WIDTH = Platform.OS === 'android'? 184 : 280

/** The logo while the app starts, in the same place as on the splash screen before it. */
export default function LoadingScreen({ text = '' }) {

    const { colors, dark, backgroundStyle } = useTheme()

    return (
        <View style={[styles.page, backgroundStyle]}>
            <Image source={dark? require('@/assets/images/logos/logo-wide-dark.png') : require('@/assets/images/logos/logo-wide.png')}
                   resizeMode="contain"
                   accessibilityLabel="Indian Valley"
                   style={styles.logo}/>
            <View style={styles.progress}>
                <ActivityIndicator size="large" color={colors.accent}/>
                {text !== '' && <Text variant="small">{text}</Text>}
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    page: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    logo: { width: LOGO_WIDTH, height: LOGO_WIDTH * 0.15 },
    progress: { position: 'absolute', top: '50%', marginTop: 56, alignItems: 'center', gap: 12 }
})
