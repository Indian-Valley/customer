import { useVerticalBarEdgeIOS } from 'expo-status-bar'
import { createContext, useContext, useMemo } from 'react'
import { Platform, useWindowDimensions } from 'react-native'
import { SafeAreaInsetsContext, useSafeAreaInsets } from 'react-native-safe-area-context'

// Everything here follows the size of the window, not the kind of device: an iPad window can be
// resized, a foldable changes size when it opens, and Android tablets come in every shape.

const SIDE_NAV_FROM = 700 // window width at which the tabs move from the bottom to the side
const SIDE_NAV_WIDTH = 96

/** The widest a page with columns gets: all the room there is on the largest iPad, held sideways. */
export const WIDE_PAGE = 1240

const NO_INSETS = { top: 0, right: 0, bottom: 0, left: 0 }

const WindowContext = createContext(null)
const ScreenContext = createContext(null)

const describe = (width, height, insets) => {
    const contentWidth = width - insets.left - insets.right
    const compact = contentWidth < 600
    return {
        width,
        height,
        insets,
        contentWidth,
        compact, // phones: one column, edge to edge
        wide: contentWidth >= 820, // room for two columns
        gutter: compact? 16 : 28 // space down the sides of a page
    }
}

export function LayoutProvider({ children }) {
    const { width, height } = useWindowDimensions()
    const { top: safeTop, right, bottom, left } = useSafeAreaInsets()
    const belowCorner = useSafeAreaInsets({ cornerAdaptation: 'vertical' }).top

    // An iPad window has its close and resize buttons in the top corner, so start below them.
    const top = Platform.isPad? belowCorner : safeTop

    // A folded iPhone Duo keeps the clock and battery in a strip down one side of the screen, and
    // Apple puts an app's tabs in that strip too. Its width is the safe area on that side.
    const systemBar = useVerticalBarEdgeIOS()

    const value = useMemo(() => {
        const insets = { top, right, bottom, left }
        const strip = systemBar === null? null : insets.right >= insets.left? 'right' : 'left'
        const nav = strip ?? (width >= SIDE_NAV_FROM? 'left' : 'bottom')
        const navWidth = strip? insets[strip] : nav === 'left'? SIDE_NAV_WIDTH + insets.left : 0

        return {
            window: { ...describe(width, height, insets), nav, navWidth, strip },
            // What's left for a screen inside the tabs. The tab bar covers the safe area on its side.
            tabScreen: describe(width - navWidth, height, {
                top: insets.top,
                bottom: nav === 'bottom'? 0 : insets.bottom,
                left: nav === 'left'? 0 : insets.left,
                right: nav === 'right'? 0 : insets.right
            })
        }
    }, [width, height, top, right, bottom, left, systemBar])

    return <WindowContext.Provider value={value}>{children}</WindowContext.Provider>
}

function ScreenArea({ area, children }) {
    return (
        <ScreenContext.Provider value={area}>
            <SafeAreaInsetsContext.Provider value={area.insets}>
                {children}
            </SafeAreaInsetsContext.Provider>
        </ScreenContext.Provider>
    )
}

/** Wraps the tab navigator, so the screens in it only count the space beside the tab bar. */
export function TabScreenArea({ children }) {
    return <ScreenArea area={useContext(WindowContext).tabScreen}>{children}</ScreenArea>
}

/**
 * Wraps one column of a page. `side` is the edge of the page it's on, 'left' or 'right', as the
 * other edge is another column and has no safe area. Null while the page is a single column.
 */
export function ColumnArea({ side, children }) {
    const layout = useLayout()
    const area = useMemo(() => side === null? layout : {
        ...layout,
        insets: { ...layout.insets, [side === 'left'? 'right' : 'left']: 0 }
    }, [layout, side])
    return <ScreenArea area={area}>{children}</ScreenArea>
}

/** Wraps the contents of a pop-up panel, which has its own width and no safe areas inside it. */
export function PanelArea({ width, children }) {
    const { height } = useWindowLayout()
    const area = useMemo(() => describe(width, height, NO_INSETS), [width, height])
    return <ScreenArea area={area}>{children}</ScreenArea>
}

/**
 * Space to leave under the last thing on a page. An iPhone's safe area already has room to spare
 * above the home line, but Android's is exactly as tall as its buttons.
 */
export const spaceBelow = (insets, gap) => (
    Platform.OS === 'android'? insets.bottom + gap : Math.max(insets.bottom, gap)
)

/** The space the current screen has to work with. */
export function useLayout() {
    const { window } = useContext(WindowContext)
    return useContext(ScreenContext) ?? window
}

/** The whole window, and where the tab bar goes in it. */
export function useWindowLayout() {
    return useContext(WindowContext).window
}
