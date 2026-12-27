import Header from '@/src/components/ui/Header/Header'
import { ClockStrip, PageScroll } from '@/src/components/ui/Screen'
import Text from '@/src/components/ui/Text'
import { ColumnArea, useLayout } from '@/src/contexts/LayoutContext'
import { useTheme } from '@/src/contexts/ThemeContext'
import { LinearGradient } from 'expo-linear-gradient'
import { Image, Pressable, StyleSheet, View } from 'react-native'

/**
 * The frame around logging in and signing up. Wide screens get a photo beside the form, so the form
 * can stay a comfortable width. `other` is the link at the bottom: { question, title, onPress }.
 */
export default function AuthScreen({ title, heading, text, other, children }) {

    const { backgroundStyle } = useTheme()
    const { insets, gutter, wide } = useLayout()

    return (
        <View style={[styles.fill, backgroundStyle]}>
            <Header title={title} hasBack/>

            <View style={styles.sides}>
                {wide && (
                    <View style={[styles.side, { marginTop: gutter, marginLeft: insets.left + gutter, marginBottom: insets.bottom + gutter }]}>
                        <View style={StyleSheet.absoluteFill}>
                            <Image source={require('@/assets/images/menu-banner.jpg')} resizeMode="cover" style={styles.photo}/>
                        </View>
                        <LinearGradient colors={['rgba(24, 46, 14, 0.78)', 'rgba(16, 84, 62, 0.86)']} style={StyleSheet.absoluteFill}/>
                        <Image source={require('@/assets/images/logos/logo-green512.png')} style={styles.logo} accessibilityLabel="Indian Valley"/>
                        <Text variant="display" center numberOfLines={2} adjustsFontSizeToFit style={styles.sideText}>Your favourites,{'\n'}a few taps away</Text>
                    </View>
                )}

                <ColumnArea side={wide? 'right' : null}>
                    <PageScroll maxWidth={460} centred={wide}>
                        <View style={styles.words}>
                            <Text variant="display" accessibilityRole="header">{heading}</Text>
                            <Text tone="muted">{text}</Text>
                        </View>
                        {children}
                        <View style={styles.other}>
                            <Text tone="muted">{other.question}</Text>
                            <Pressable onPress={other.onPress} hitSlop={12} accessibilityRole="link">
                                <Text variant="label" tone="accent">{other.title}</Text>
                            </Pressable>
                        </View>
                    </PageScroll>
                </ColumnArea>
            </View>

            <ClockStrip/>
        </View>
    )
}

const styles = StyleSheet.create({
    fill: { flex: 1 },
    sides: { flex: 1, flexDirection: 'row' },
    side: { width: '42%', alignItems: 'center', justifyContent: 'center', gap: 28, padding: 16, borderRadius: 28, overflow: 'hidden' },
    photo: { width: '100%', height: '100%' },
    logo: { width: 190, height: 190 },
    sideText: { color: '#fff', fontSize: 34, lineHeight: 46 },
    words: { gap: 2 },
    other: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 6, paddingTop: 4 }
})
