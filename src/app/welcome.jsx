import Button from '@/src/components/ui/Button'
import Icon from '@/src/components/ui/Icon'
import { ClockStrip } from '@/src/components/ui/Screen'
import Text from '@/src/components/ui/Text'
import { info } from '@/src/constants'
import { useWindowLayout } from '@/src/contexts/LayoutContext'
import { useTheme } from '@/src/contexts/ThemeContext'
import { save, WELCOME_SEEN_KEY } from '@/src/storage'

import { LinearGradient } from 'expo-linear-gradient'
import { Stack, useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useEffect, useState } from 'react'
import { Image, Pressable, StyleSheet, View } from 'react-native'
import Animated, { useAnimatedRef, useAnimatedStyle, useReducedMotion, useScrollOffset } from 'react-native-reanimated'

// First-launch onboarding. Shown once to users who aren't signed in (see useAuthListener).
// Everything here is skippable: the menu can always be browsed as a guest.
const SLIDES = [
    {
        title: `Welcome to ${info.title}`,
        text: 'Browse our full menu, then order for delivery\u00a0or\u00a0collection.'
    },
    {
        icon: 'moped',
        title: 'Track your order live',
        text: 'Get updates as your order is accepted, prepared and sent out for delivery.'
    },
    {
        icon: 'star-circle',
        title: 'Earn Valley Rewards',
        text: 'Create a free account to earn 10 points for every £1 you spend. Every 500 points gets you £5 off an order.'
    }
]

export default function WelcomeScreen() {

    const router = useRouter()
    const { colors, backgroundStyle, raisedStyle } = useTheme()
    const { width, height, insets, contentWidth, strip } = useWindowLayout()

    const slides = useAnimatedRef()
    const scrolled = useScrollOffset(slides)
    const [index, setIndex] = useState(0)
    const isLast = index === SLIDES.length - 1
    const statusBarStyle = strip? colors.statusBar : 'light' // it's on top of the photo

    const photoWidth = strip? contentWidth : width
    const photoHeight = Math.round(height * (height > 900? 0.52 : 0.44))
    const logoSize = Math.min(photoHeight * 0.62, 240)

    const showSlide = (i, animated = true) => {
        slides.current?.scrollTo({ x: i * contentWidth, animated })
        setIndex(i)
    }

    // Each slide is as wide as the window, so stay on the same one when that changes.
    useEffect(() => { showSlide(index, false) }, [contentWidth])

    // Leave onboarding for Home. Optionally open login/sign-up on top of it, so that
    // signing in (which dismisses those screens) lands on Home rather than back here.
    const finish = async next => {
        await save(WELCOME_SEEN_KEY, true)
        router.replace('/home')
        if (next) router.push(next)
    }

    return (
        <View style={[styles.fill, backgroundStyle]}>
            <Stack.Screen options={{ statusBarStyle }}/>
            <StatusBar style={statusBarStyle}/>
            <CurvedPhoto left={strip? insets.left : 0} width={photoWidth} height={photoHeight}/>

            <Animated.ScrollView ref={slides}
                                 horizontal
                                 pagingEnabled
                                 bounces={false}
                                 showsHorizontalScrollIndicator={false}
                                 scrollEventThrottle={16}
                                 onMomentumScrollEnd={e => setIndex(Math.round(e.nativeEvent.contentOffset.x / contentWidth))}
                                 style={{ marginLeft: insets.left, marginRight: insets.right }}>
                {SLIDES.map(({ icon, title, text }, i) => (
                    <View key={title} style={{ width: contentWidth }}>
                        <View style={[styles.visual, { height: photoHeight, paddingTop: insets.top }]}>
                            <AlongCurve radius={photoWidth} scrolled={scrolled} centredAt={i * contentWidth}>
                                {icon? (
                                    <View style={[styles.icon, raisedStyle, { backgroundColor: colors.card }]}>
                                        <Icon name={icon} size={76} color={colors.accent}/>
                                    </View>
                                ) : (
                                    <Image source={require('@/assets/images/logos/logo-green512.png')}
                                           accessibilityLabel={info.title}
                                           style={{ width: logoSize, height: logoSize }}/>
                                )}
                            </AlongCurve>
                        </View>
                        <View style={styles.words}>
                            <Text variant="display" center accessibilityRole="header">{title}</Text>
                            <Text tone="muted" center style={styles.text}>{text}</Text>
                        </View>
                    </View>
                ))}
            </Animated.ScrollView>

            <View style={{ paddingLeft: insets.left + 24, paddingRight: insets.right + 24, paddingBottom: insets.bottom + 12 }}>
                <View style={styles.controls}>
                    <View style={styles.dots}>
                        {SLIDES.map(({ title }, i) => (
                            <Pressable key={title}
                                       onPress={() => showSlide(i)}
                                       hitSlop={12}
                                       accessibilityRole="button"
                                       accessibilityLabel={`Page ${i + 1} of ${SLIDES.length}`}
                                       accessibilityState={{ selected: i === index }}
                                       style={[styles.dot, i === index && styles.dotSelected, {
                                           backgroundColor: i === index? colors.accent : colors.accentSoft
                                       }]}/>
                        ))}
                    </View>
                    {isLast? (
                        <View style={styles.buttons}>
                            <Button variant="soft" title="Log in" style={styles.fill} onPress={() => finish('/login')}/>
                            <Button title="Sign up" style={styles.fill} onPress={() => finish('/signup')}/>
                        </View>
                    ) : <Button title="Next" onPress={() => showSlide(index + 1)}/>}
                    <Button small variant="plain" title={isLast? 'Continue as guest' : 'Skip'} onPress={() => finish()}/>
                </View>
            </View>
            <ClockStrip/>
        </View>
    )
}

/**
 * As the slides move sideways, lifts its children by as much as the photo's edge rises there, so
 * they follow the curve. `radius` is the curve's, `centredAt` how far to scroll to be in the middle.
 */
function AlongCurve({ radius, scrolled, centredAt, children }) {
    const reducedMotion = useReducedMotion()
    const style = useAnimatedStyle(() => {
        const across = reducedMotion? 0 : Math.min(Math.abs(scrolled.value - centredAt), radius)
        return { transform: [{ translateY: Math.sqrt(radius ** 2 - across ** 2) - radius }] }
    })
    return <Animated.View style={style}>{children}</Animated.View>
}

/** Fills the top of the page, ending in the bottom of a circle twice its width. */
function CurvedPhoto({ left, width, height }) {
    return (
        <View style={[styles.photo, { left, width, height }]}>
            <View style={[styles.circle, { width: width * 2, height: width * 2, borderRadius: width, left: -width / 2 }]}>
                <View style={[styles.circlePart, { width, height, left: width / 2 }]}>
                    <Image source={require('@/assets/images/menu-banner.jpg')} resizeMode="cover" style={styles.image}/>
                    <LinearGradient colors={['rgba(18, 30, 12, 0.72)', 'rgba(18, 30, 12, 0.3)']} style={StyleSheet.absoluteFill}/>
                </View>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    fill: { flex: 1 },
    photo: { position: 'absolute', top: 0, overflow: 'hidden' },
    circle: { position: 'absolute', bottom: 0, overflow: 'hidden' },
    circlePart: { position: 'absolute', bottom: 0 },
    image: { width: '100%', height: '100%' },
    visual: { alignItems: 'center', justifyContent: 'center' },
    icon: { width: 144, height: 144, borderRadius: 72, alignItems: 'center', justifyContent: 'center' },
    words: { alignSelf: 'center', maxWidth: 480, paddingTop: 28, paddingHorizontal: 28, gap: 10 },
    text: { fontSize: 17, lineHeight: 25 },
    controls: { alignSelf: 'center', width: '100%', maxWidth: 400, gap: 10 },
    dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 12 },
    dot: { width: 8, height: 8, borderRadius: 4 },
    dotSelected: { width: 22 },
    buttons: { flexDirection: 'row', gap: 12 }
})
