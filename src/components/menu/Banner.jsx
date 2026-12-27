import Text from '@/src/components/ui/Text'
import { LinearGradient } from 'expo-linear-gradient'
import { Image, StyleSheet, View } from 'react-native'

/** A photo with a title on it. What's inside it goes in the corner, for a button. */
export default function Banner({ title, text, style, children }) {
    return (
        <View style={[styles.banner, style]}>
            <View style={StyleSheet.absoluteFill}>
                <Image source={require('@/assets/images/menu-banner.jpg')} resizeMode="cover" style={styles.photo}/>
            </View>
            <LinearGradient colors={['rgba(18, 34, 12, 0.9)', 'rgba(18, 34, 12, 0.72)', 'rgba(18, 34, 12, 0.25)']}
                            end={{ x: 1, y: 0 }}
                            style={StyleSheet.absoluteFill}/>
            <Text variant="display" accessibilityRole="header" style={styles.title}>{title}</Text>
            <View style={styles.row}>
                <Text style={styles.text}>{text}</Text>
                {children}
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    banner: { minHeight: 132, justifyContent: 'flex-end', padding: 20, borderRadius: 22, overflow: 'hidden', backgroundColor: '#1D2A17' },
    photo: { width: '100%', height: '100%' },
    title: { color: '#fff' },
    row: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
    text: { flex: 1, color: 'rgba(255, 255, 255, 0.88)' }
})
