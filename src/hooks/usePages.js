import { useEffect, useRef, useState } from 'react'

const RESIZING = 1000 // ms

/**
 * For a ScrollView that's swiped a page at a time: which page it's on, and a way to go to another.
 * `width` is the width of a page. The `events` go on the ScrollView.
 */
export default function usePages(scroller, width) {

    const [index, setIndex] = useState(0)
    const resizedAt = useRef(0)

    const goTo = (page, animated = true) => {
        setIndex(page)
        scroller.current?.scrollTo({ x: page * width, animated })
    }

    // Stay on the same page when a window is resized, the screen turns or a foldable opens.
    useEffect(() => {
        resizedAt.current = Date.now()
        goTo(index, false)
    }, [width])

    const settle = ({ layoutMeasurement }, offset) => {
        if (!offset || Math.abs(layoutMeasurement.width - width) > 1) return
        const page = Math.round(offset.x / width)
        // iOS may move the ScrollView by itself when its size changes. Nobody swiped it, so put it back.
        if (Date.now() - resizedAt.current > RESIZING) setIndex(page)
        else if (page !== index) goTo(index, false)
    }

    const events = {
        onScrollBeginDrag: () => { resizedAt.current = 0 },
        onScrollEndDrag: ({ nativeEvent }) => settle(nativeEvent, nativeEvent.targetContentOffset),
        onMomentumScrollEnd: ({ nativeEvent }) => settle(nativeEvent, nativeEvent.contentOffset)
    }

    return { index, goTo, events }
}
