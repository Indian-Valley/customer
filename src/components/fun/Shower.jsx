import Icon from '@/src/components/ui/Icon'
import { FOOD, NAAN } from '@/src/constants/food'
import { useWindowLayout } from '@/src/contexts/LayoutContext'
import { endShower, useShower } from '@/src/utils/shower'

import { useEffect, useState } from 'react'
import { Image, StyleSheet, View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated'

const PIECES = 28
const LONGEST_WAIT = 900, LONGEST_FALL = 2600 // ms

const CHILLIES = [['chili-hot', '#D3263C'], ['chili-medium', '#F0562B'], ['chili-mild', '#2C8F45']]
const CONFETTI = ['#0F814E', '#E5A93B', '#1187D1', '#DB1F74', '#7B2FF0', '#F0562B']

const oneOf = list => list[Math.floor(Math.random() * list.length)]
const between = (least, most) => least + Math.random() * (most - least)

const DRAW = {
    food: size => <Image source={oneOf(FOOD)} style={{ width: size, height: size }}/>,
    naan: size => <Image source={NAAN} style={{ width: size, height: size }}/>,
    chilli: size => {
        const [name, color] = oneOf(CHILLIES)
        return <Icon name={name} size={size} color={color}/>
    },
    confetti: () => <View style={{ width: between(7, 11), height: between(10, 18), borderRadius: 2, backgroundColor: oneOf(CONFETTI) }}/>
}

/** Draws what startShower() asks for. There's one for the whole app, and touches go through it. */
export default function Shower() {
    const shower = useShower()
    const reducedMotion = useReducedMotion()
    return shower && !reducedMotion && <Falling key={shower.key} kind={shower.kind}/>
}

function Falling({ kind }) {

    const [pieces] = useState(() => Array.from({ length: kind === 'confetti'? PIECES * 2 : PIECES }, (_, i) => {
        const size = between(30, 54)
        return { key: i, size, across: Math.random(), wait: between(0, LONGEST_WAIT), time: between(1700, LONGEST_FALL), turn: between(-540, 540), sway: between(-26, 26), drawing: DRAW[kind](size) }
    }))

    useEffect(() => {
        const timer = setTimeout(endShower, LONGEST_WAIT + LONGEST_FALL)
        return () => clearTimeout(timer)
    }, [])

    return (
        <View pointerEvents="none" aria-hidden style={StyleSheet.absoluteFill}>
            {pieces.map(({ key, ...piece }) => <Piece key={key} {...piece}/>)}
        </View>
    )
}

function Piece({ size, across, wait, time, turn, sway, drawing }) {

    const { width, height } = useWindowLayout()
    const fall = useSharedValue(0)

    useEffect(() => {
        fall.value = withDelay(wait, withTiming(1, { duration: time, easing: Easing.in(Easing.quad) }))
    }, [])

    const style = useAnimatedStyle(() => ({
        transform: [
            { translateX: across * (width - size) + Math.sin(fall.value * 7) * sway },
            { translateY: fall.value * (height + size * 3) - size * 1.5 },
            { rotate: `${fall.value * turn}deg` }
        ]
    }))

    return <Animated.View style={[styles.piece, style]}>{drawing}</Animated.View>
}

const styles = StyleSheet.create({
    piece: { position: 'absolute', top: 0, left: 0 }
})
