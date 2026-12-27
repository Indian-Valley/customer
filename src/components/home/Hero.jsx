import PunchLine from '@/src/components/home/PunchLine'
import Button from '@/src/components/ui/Button'
import Icon from '@/src/components/ui/Icon'
import Text from '@/src/components/ui/Text'
import { PUNS } from '@/src/constants/fun'
import usePages from '@/src/hooks/usePages'
import { fonts, gradients } from '@/src/theme'
import { tick } from '@/src/utils/haptics'
import { LinearGradient } from 'expo-linear-gradient'
import { useFocusEffect } from 'expo-router'
import { useCallback, useRef, useState } from 'react'
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, useReducedMotion, withTiming, ZoomIn } from 'react-native-reanimated'

const SECONDS_PER_SLIDE = 5

const SLIDES = [
    { photo: require('@/assets/images/banners/samosa_banner.jpg'), lead: name => `Hey ${name || 'there'}!`, punch: 'HUNGRY?' },
    { photo: require('@/assets/images/banners/curry_banner.jpg'), lead: () => 'Keep calm and', punch: 'CURRY ON!' },
    { photo: require('@/assets/images/banners/naan_banner.png'), lead: () => 'Naan-stop', punch: 'FLAVOUR!' },
    { photo: require('@/assets/images/banners/traditional_food_banner.jpg'), lead: () => 'Hey now, don\'t', punch: 'DAAL-AY!' }
]

/**
 * The banner at the top of Home. On phones the words sit on the photo; `split` puts them on a
 * green panel beside it, for wider screens.
 */
export default function Hero({ name, width, height, split = false, onOrder }) {

    const [puns, setPuns] = useState({}) // for slides whose words have been tapped
    const nextPun = useRef(0)
    const scroller = useRef(null)
    const { index, goTo, events } = usePages(scroller, width)
    const touching = useRef(false)
    const reducedMotion = useReducedMotion()

    const tellPun = slide => {
        tick()
        const pun = PUNS[nextPun.current++ % PUNS.length]
        setPuns(told => ({ ...told, [slide]: pun }))
    }

    // Move on by itself, but only while it's being looked at and nobody is swiping it.
    useFocusEffect(useCallback(() => {
        if (reducedMotion) return
        const timer = setTimeout(() => {
            if (!touching.current) goTo((index + 1) % SLIDES.length)
        }, SECONDS_PER_SLIDE * 1000)
        return () => clearTimeout(timer)
    }, [index, width, puns, reducedMotion]))

    const panelWidth = split? Math.round(width * 0.46) : width
    const size = Math.min(split? panelWidth * 0.15 : width * 0.16, 76)

    return (
        <View style={[{ width, height }, split && styles.rounded]}>
            <ScrollView ref={scroller}
                        horizontal
                        pagingEnabled
                        bounces={false}
                        showsHorizontalScrollIndicator={false}
                        onTouchStart={() => { touching.current = true }}
                        onTouchEnd={() => { touching.current = false }}
                        onTouchCancel={() => { touching.current = false }}
                        {...events}>
                {SLIDES.map(({ photo, lead, punch }, i) => (
                    <View key={punch} style={[styles.slide, { width, height }]}>
                        <Image source={photo}
                               resizeMode="cover"
                               style={[styles.photo, { width: split? width - panelWidth : width, height }]}/>
                        {split? (
                            <LinearGradient colors={gradients.brand}
                                            end={{ x: 1, y: 1 }}
                                            style={[styles.panel, { width: panelWidth }]}/>
                        ) : (
                            <LinearGradient colors={['rgba(0,0,0,0.62)', 'rgba(0,0,0,0.28)', 'rgba(0,0,0,0.78)']}
                                            style={StyleSheet.absoluteFill}/>
                        )}
                        <Pressable accessible={false}
                                   onPress={() => tellPun(i)}
                                   style={[styles.words, split? styles.wordsBeside : styles.wordsOver, { width: panelWidth }]}>
                            <Animated.View key={puns[i]?.[1]}
                                           entering={puns[i] && ZoomIn.springify(420).dampingRatio(0.6)}
                                           style={[styles.line, !split && styles.lineOver]}>
                                <Text numberOfLines={1}
                                      adjustsFontSizeToFit
                                      maxFontSizeMultiplier={1}
                                      style={[styles.lead, { fontSize: size * 0.8, lineHeight: size * 0.96 }]}>
                                    {puns[i]?.[0] ?? lead(name)}
                                </Text>
                                <PunchLine text={puns[i]?.[1] ?? punch} size={size} center={!split}/>
                            </Animated.View>
                        </Pressable>
                    </View>
                ))}
            </ScrollView>

            <View pointerEvents="box-none" style={[styles.controls, split? styles.controlsBeside : styles.controlsOver, { width: panelWidth }]}>
                {split? (
                    <Button title="Order now" icon="silverware-fork-knife" variant="onFill" onPress={onOrder}/>
                ) : (
                    <Pressable onPress={onOrder}
                               accessibilityRole="button"
                               accessibilityLabel="Order now"
                               style={({ pressed }) => [styles.order, { opacity: pressed? 0.8 : 1 }]}>
                        <LinearGradient colors={['#2B4D17', '#1F9A60', '#177E89']}
                                        end={{ x: 1, y: 1 }}
                                        style={styles.orderFill}>
                            <Icon name="silverware-fork-knife" size={20} color="#fff"/>
                            <Text variant="heading" style={styles.orderText}>Order now</Text>
                        </LinearGradient>
                    </Pressable>
                )}
                <View style={styles.dots}>
                    {SLIDES.map(({ punch }, i) => (
                        <Dot key={punch} active={i === index} onPress={() => goTo(i)} label={`Banner ${i + 1} of ${SLIDES.length}`}/>
                    ))}
                </View>
            </View>
        </View>
    )
}

function Dot({ active, label, onPress }) {
    const style = useAnimatedStyle(() => ({
        width: withTiming(active? 18 : 8, { duration: 200 }),
        opacity: withTiming(active? 1 : 0.45, { duration: 200 })
    }))
    return (
        <Pressable onPress={onPress} hitSlop={{ top: 12, bottom: 12 }} accessibilityRole="button" accessibilityLabel={label} style={styles.dotArea}>
            <Animated.View style={[styles.dot, style]}/>
        </Pressable>
    )
}

const styles = StyleSheet.create({
    rounded: { borderRadius: 28, overflow: 'hidden' },
    slide: { overflow: 'hidden', backgroundColor: '#1D2A17' },
    photo: { position: 'absolute', top: 0, right: 0 },
    panel: { position: 'absolute', top: 0, bottom: 0, left: 0 },

    words: { position: 'absolute', left: 0, top: 0 },
    wordsOver: { bottom: 104, paddingHorizontal: 20, justifyContent: 'center' },
    wordsBeside: { bottom: 112, paddingLeft: 36, paddingRight: 28, justifyContent: 'center' },
    line: { gap: 2 },
    lineOver: { alignItems: 'center' },
    lead: { fontFamily: fonts.poster, color: '#fff', letterSpacing: 1.5 },

    controls: { position: 'absolute', left: 0, bottom: 0 },
    controlsOver: { alignItems: 'center', gap: 14, paddingBottom: 16, paddingHorizontal: 32 },
    controlsBeside: { alignItems: 'flex-start', gap: 18, paddingLeft: 36, paddingBottom: 28 },
    order: { width: '100%', maxWidth: 340, borderRadius: 27, overflow: 'hidden' },
    orderFill: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        height: 54,
        borderRadius: 27,
        borderWidth: 2,
        borderColor: 'rgba(255, 255, 255, 0.45)'
    },
    orderText: { color: '#fff' },
    dots: { flexDirection: 'row', alignItems: 'center' },
    dotArea: { padding: 4 },
    dot: { height: 8, borderRadius: 4, backgroundColor: '#fff' }
})
