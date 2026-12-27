import { useRef } from 'react'
import { Pressable } from 'react-native'

const IN_A_ROW = 700 // ms between taps

/** Something that does nothing at first, but does after a few quick taps. */
export default function SecretTaps({ times = 5, onFound, children, ...props }) {

    const taps = useRef({ count: 0, last: 0 })

    const tapped = () => {
        const now = Date.now()
        const { count, last } = taps.current
        taps.current = { count: now - last < IN_A_ROW? count + 1 : 1, last: now }
        if (taps.current.count === times) {
            taps.current.count = 0
            onFound()
        }
    }

    // Screen readers still read out what's inside, but not that it's a button.
    return <Pressable accessible={false} hitSlop={12} onPress={tapped} {...props}>{children}</Pressable>
}
