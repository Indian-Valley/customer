import Button from '@/src/components/ui/Button'
import Icon from '@/src/components/ui/Icon'
import Sheet from '@/src/components/ui/Sheet'
import Text from '@/src/components/ui/Text'
import { useTheme } from '@/src/contexts/ThemeContext'
import { addToCart } from '@/src/slices/cartSlice'
import { bump, tick } from '@/src/utils/haptics'
import { displayName, everyMain } from '@/src/utils/menu'
import { money } from '@/src/utils/orders'

import { useEffect, useMemo, useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated'
import Toast from 'react-native-toast-message'
import { useDispatch } from 'react-redux'

const ROLL_TIME = 900, SHUFFLE_EVERY = 75 // ms

/** For anyone who can't decide: a button that picks a main course. */
export default function SurpriseMe({ menu }) {

    const [open, setOpen] = useState(false)

    return (<>
        <Button small variant="onFill" icon="dice-5" title="Surprise me" onPress={() => setOpen(true)}/>
        <Sheet title="Can't decide?" visible={open} maxWidth={420} onClose={() => setOpen(false)}>
            <Dice menu={menu} onDone={() => setOpen(false)}/>
        </Sheet>
    </>)
}

function Dice({ menu, onDone }) {

    const { colors } = useTheme()
    const dispatch = useDispatch()
    const reducedMotion = useReducedMotion()

    const mains = useMemo(() => everyMain(menu), [menu])
    const [pick, setPick] = useState(mains[0])
    const [rolling, setRolling] = useState(true)
    const timer = useRef(null)
    const turn = useSharedValue(0), size = useSharedValue(1)

    const another = () => setPick(last => {
        const others = mains.filter(main => main !== last)
        return others[Math.floor(Math.random() * others.length)] ?? last
    })

    const roll = () => {
        clearInterval(timer.current)
        setRolling(true)
        another()
        turn.value = withTiming(turn.value + 720, { duration: ROLL_TIME })
        const started = Date.now()
        timer.current = setInterval(() => {
            if (!reducedMotion) another()
            if (Date.now() - started < ROLL_TIME) return
            clearInterval(timer.current)
            setRolling(false)
            bump()
            size.value = withSequence(withTiming(1.16, { duration: 90 }), withSpring(1, { duration: 400, dampingRatio: 0.45 }))
        }, SHUFFLE_EVERY)
    }

    useEffect(() => {
        roll()
        return () => clearInterval(timer.current)
    }, [])

    const add = () => {
        tick()
        dispatch(addToCart(pick.item))
        Toast.show({ type: 'success', text1: 'Good choice!', text2: `${displayName(pick.item.name)} is in your basket.`, props: { icon: pick.icon } })
        onDone()
    }

    const diceStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }, { scale: size.value }] }))

    if (!pick) return null

    return (
        <View style={styles.content}>
            <Animated.View style={[styles.dice, { backgroundColor: colors.accentSoft }, diceStyle]}>
                <Icon name={rolling? 'dice-5' : pick.icon} size={52} color={colors.accent}/>
            </Animated.View>
            <View style={[styles.words, { opacity: rolling? 0.45 : 1 }]} accessibilityLiveRegion="polite">
                <Text variant="title" center numberOfLines={2}>{displayName(pick.item.name)}</Text>
                <Text variant="label" tone="accent" center style={styles.price}>{money(pick.item.price)}</Text>
                <Text variant="small" center numberOfLines={3}>{pick.description ?? pick.category}</Text>
            </View>
            <View style={styles.buttons}>
                <Button title="Add to basket" icon="basket-plus-outline" disabled={rolling} onPress={add}/>
                <Button title="Roll again" icon="dice-5-outline" variant="soft" disabled={rolling} onPress={roll}/>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    content: { alignItems: 'center', gap: 18, paddingVertical: 8 },
    dice: { width: 104, height: 104, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
    words: { gap: 4, minHeight: 116, maxWidth: 320, justifyContent: 'flex-start' },
    price: { fontVariant: ['tabular-nums'] },
    buttons: { alignSelf: 'stretch', gap: 10 }
})
