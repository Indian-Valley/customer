import NotificationChoice from '@/src/components/settings/NotificationChoice'
import ThemeChoice from '@/src/components/settings/ThemeChoice'
import Button from '@/src/components/ui/Button'
import { ClockStrip } from '@/src/components/ui/Screen'
import Text from '@/src/components/ui/Text'
import Bell from '@/src/components/welcome/Bell'
import CurvedPhoto, { AlongCurve } from '@/src/components/welcome/CurvedPhoto'
import FloatingFood from '@/src/components/welcome/FloatingFood'
import LiveOrder from '@/src/components/welcome/LiveOrder'
import RewardStar from '@/src/components/welcome/RewardStar'
import Sky from '@/src/components/welcome/Sky'
import { info } from '@/src/constants'
import { useWindowLayout } from '@/src/contexts/LayoutContext'
import { useTheme } from '@/src/contexts/ThemeContext'
import usePages from '@/src/hooks/usePages'
import { save, WELCOME_SEEN_KEY } from '@/src/storage'
import { tick } from '@/src/utils/haptics'

import { Stack, useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useEffect, useRef, useState } from 'react'
import { BackHandler, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native'
import Animated, { FadeIn, FadeInDown, interpolateColor, useAnimatedRef, useAnimatedStyle, useReducedMotion, useScrollOffset } from 'react-native-reanimated'

// The height of everything under the photo on a page with something to choose, and how much more
// that is with text twice the usual size. The app's text grows up to 1.4 times.
const CHOICES_NEED = 492, LARGE_TEXT_NEEDS = 320, LARGEST_TEXT = 1.4

/**
 * First-launch onboarding. Shown once to users who aren't signed in (see useAuthListener). It shows
 * them around, and lets them set up notifications and the theme. Everything here can be skipped:
 * the menu can always be browsed as a guest.
 */
export default function WelcomeScreen() {

    const router = useRouter()
    const { colors } = useTheme()
    const { width, height, insets, contentWidth, compact, strip } = useWindowLayout()
    const { fontScale } = useWindowDimensions()

    const pager = useAnimatedRef()
    const scrolled = useScrollOffset(pager)
    const { index, goTo, events } = usePages(pager, contentWidth)
    const [notifications, setNotifications] = useState(null) // which choice, once they've made one

    const statusBarStyle = strip? colors.statusBar : 'light' // it's on top of the photo

    const photoWidth = strip? contentWidth : width
    const tall = Math.round(height * (height > 900? 0.52 : 0.44))
    const choicesNeed = CHOICES_NEED + LARGE_TEXT_NEEDS * (Math.min(Math.max(fontScale, 1), LARGEST_TEXT) - 1)
    const short = Math.round(Math.max(insets.top + 132, Math.min(tall, height - insets.bottom - choicesNeed)))

    const logoSize = Math.min(tall * 0.6, compact? 230 : 340)
    const pictureSize = Math.min((short - insets.top) * 0.62, compact? 144 : 240)
    const pictureWidth = Math.min(contentWidth - 40, compact? 350 : 440)

    const pages = [
        {
            title: `Welcome to ${info.title}`,
            text: 'Browse our full menu, then order for delivery\u00a0or\u00a0collection.',
            picture: <FloatingFood size={logoSize} room={contentWidth}/>,
            next: 'Show me around'
        },
        {
            title: 'Track your order live',
            text: 'See when it\'s being cooked, on its way to you or ready to collect.',
            picture: <LiveOrder active={index === 1} width={Math.min(pictureWidth, compact? 320 : 400)}/>
        },
        {
            title: 'Stay in the loop',
            text: 'What would you like us to tell you about?',
            picture: <Bell active={index === 2} choice={notifications} size={pictureSize} width={pictureWidth}/>,
            choices: <NotificationChoice choice={notifications} onChange={setNotifications}/>
        },
        {
            title: 'Light or dark?',
            text: 'Auto goes along with your device. You can change this and your notifications in Settings.',
            picture: <Sky size={pictureSize}/>,
            choices: <ThemeChoice raised/>
        },
        {
            title: 'Earn Valley Rewards',
            text: 'Create a free account to earn 10 points for every £1 you spend. Every 500 points gets you £5 off an order.',
            picture: <RewardStar active={index === 4} size={compact? 150 : 230}/>
        }
    ]

    const heights = pages.map(({ choices }) => choices? short : tall)
    const lift = {
        stops: pages.map((_, i) => i * contentWidth),
        amounts: heights.map(pageHeight => pageHeight - tall)
    }
    const isLast = index === pages.length - 1

    const arrived = useRef(false)
    useEffect(() => {
        if (arrived.current) tick()
        arrived.current = true
    }, [index])

    // Android's back button goes to the page before, and only closes the app from the first one.
    useEffect(() => {
        if (index === 0) return
        const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
            goTo(index - 1)
            return true
        })
        return () => subscription.remove()
    }, [index, contentWidth])

    // Leave onboarding for Home. Optionally open login/sign-up on top of it, so that
    // signing in (which dismisses those screens) lands on Home rather than back here.
    const finish = async next => {
        await save(WELCOME_SEEN_KEY, true)
        router.replace('/home')
        if (next) router.push(next)
    }

    return (
        <Animated.View style={[styles.fill, styles.background, { backgroundColor: colors.background }]}>
            <Stack.Screen options={{ statusBarStyle }}/>
            <StatusBar style={statusBarStyle}/>
            <CurvedPhoto left={strip? insets.left : 0} width={photoWidth} height={tall} scrolled={scrolled} lift={lift}/>

            <Animated.ScrollView ref={pager}
                                 horizontal
                                 pagingEnabled
                                 bounces={false}
                                 showsHorizontalScrollIndicator={false}
                                 scrollEventThrottle={16}
                                 style={{ marginLeft: insets.left, marginRight: insets.right }}
                                 {...events}>
                {pages.map(({ title, text, picture, choices }, i) => (
                    <View key={title} aria-hidden={i !== index} style={{ width: contentWidth }}>
                        <View style={[styles.picture, { height: heights[i], paddingTop: insets.top }]}>
                            <AlongCurve radius={photoWidth} scrolled={scrolled} lift={lift} page={i}>{picture}</AlongCurve>
                        </View>
                        <Words scrolled={scrolled} centredAt={lift.stops[i]} pageWidth={contentWidth}>
                            <Text variant="display" center maxFontSizeMultiplier={1.2} accessibilityRole="header">{title}</Text>
                            <Text tone="muted" center style={[styles.text, choices && styles.shorterText]}>{text}</Text>
                            {choices && <View style={styles.choices}>{choices}</View>}
                        </Words>
                    </View>
                ))}
            </Animated.ScrollView>

            <Animated.View entering={FadeInDown.delay(650).duration(400)}
                           style={{ paddingLeft: insets.left + 24, paddingRight: insets.right + 24, paddingBottom: insets.bottom + 12 }}>
                <View style={styles.controls}>
                    <View style={styles.dots}>
                        {pages.map(({ title }, i) => (
                            <Dot key={title}
                                 page={i}
                                 scrolled={scrolled}
                                 pageWidth={contentWidth}
                                 label={`Page ${i + 1} of ${pages.length}`}
                                 selected={i === index}
                                 onPress={() => goTo(i)}/>
                        ))}
                    </View>
                    {isLast? (
                        <Animated.View entering={FadeIn.duration(300)} style={styles.buttons}>
                            <Button variant="soft" title="Log in" style={styles.fill} onPress={() => finish('/login')}/>
                            <Button title="Sign up" style={styles.fill} onPress={() => finish('/signup')}/>
                        </Animated.View>
                    ) : <Button title={pages[index].next ?? 'Next'} onPress={() => goTo(index + 1)}/>}
                    <Button small variant="plain" title={isLast? 'Continue as guest' : 'Skip'} onPress={() => finish()}/>
                </View>
            </Animated.View>
            <ClockStrip/>
        </Animated.View>
    )
}

/** Everything under a page's picture. It fades out on the way to another page, a bit faster than it moves. */
function Words({ scrolled, centredAt, pageWidth, children }) {
    const reducedMotion = useReducedMotion()
    const style = useAnimatedStyle(() => {
        const away = (scrolled.value - centredAt) / pageWidth
        return {
            opacity: Math.max(0, 1 - Math.abs(away) * 1.7),
            transform: [{ translateX: reducedMotion? 0 : away * -pageWidth * 0.22 }]
        }
    })
    return (
        <Animated.View entering={FadeInDown.delay(350).duration(450)} style={styles.fill}>
            <Animated.View style={[styles.fill, style]}>
                {/* It all fits, except with very large text on a small phone. */}
                <ScrollView bounces={false} showsVerticalScrollIndicator={false} contentContainerStyle={styles.words}>{children}</ScrollView>
            </Animated.View>
        </Animated.View>
    )
}

/** Grows into a pill as its page comes by. */
function Dot({ page, scrolled, pageWidth, label, selected, onPress }) {
    const { colors } = useTheme()
    const { accent, accentSoft } = colors
    const style = useAnimatedStyle(() => {
        const near = Math.max(0, 1 - Math.abs(scrolled.value / pageWidth - page))
        return { width: 8 + near * 16, backgroundColor: interpolateColor(near, [0, 1], [accentSoft, accent]) }
    })
    return (
        <Pressable onPress={onPress}
                   hitSlop={{ top: 12, bottom: 12, left: 4, right: 4 }}
                   accessibilityRole="button"
                   accessibilityLabel={label}
                   accessibilityState={{ selected }}>
            <Animated.View style={[styles.dot, style]}/>
        </Pressable>
    )
}

const styles = StyleSheet.create({
    fill: { flex: 1 },
    background: { transitionProperty: 'backgroundColor', transitionDuration: 350 }, // for trying out the themes
    picture: { alignItems: 'center', justifyContent: 'center' },
    words: { alignSelf: 'center', width: '100%', maxWidth: 480, paddingTop: 24, paddingBottom: 12, paddingHorizontal: 24, gap: 8 },
    text: { fontSize: 17, lineHeight: 25 },
    shorterText: { fontSize: 15, lineHeight: 22 },
    choices: { marginTop: 14 },
    controls: { alignSelf: 'center', width: '100%', maxWidth: 400, gap: 10 },
    dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 12 },
    dot: { height: 8, borderRadius: 4 },
    buttons: { flexDirection: 'row', gap: 12 }
})
