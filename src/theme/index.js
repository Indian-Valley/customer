import { DarkTheme, DefaultTheme } from 'expo-router/react-navigation'

// Embedded in the app by the expo-font plugin (see app.json).
export const fonts = {
    display: 'ShantellSans-ExtraBold', // big, playful headings
    poster: 'BebasNeue' // the line above them on Home
}

export const gradients = {
    brand: ['#2B4D17', '#1D7A4B', '#177E89'],
    // For the special offers. All dark enough for white text.
    lagoon: ['#0A8791', '#12714B'],
    sky: ['#1187D1', '#4A3CE6'],
    berry: ['#7B2FF0', '#DB1F74']
}

const light = {
    text: '#2C332A',
    muted: '#636D60',
    background: '#EBEEE6',
    card: '#FAFBF7',
    field: '#EDF0E8',
    hairline: 'rgba(43, 77, 23, 0.13)',
    switchOff: '#C3C9BE',

    accent: '#0F7A4A', // green text and icons on a card or the background
    accentSoft: 'rgba(15, 129, 78, 0.12)',
    gold: '#8F5F0C',
    goldSoft: 'rgba(229, 169, 59, 0.2)',
    dangerText: '#B23B3B',
    dangerSoft: 'rgba(205, 92, 92, 0.15)'
}

const dark = {
    text: '#F7F7F2',
    muted: '#A6AFA3',
    background: '#191E19',
    card: '#252E25',
    field: '#1B211B',
    hairline: 'rgba(255, 255, 255, 0.09)',
    switchOff: '#4B564A',

    accent: '#58CB95',
    accentSoft: 'rgba(56, 178, 121, 0.17)',
    gold: '#EDBB57',
    goldSoft: 'rgba(229, 169, 59, 0.17)',
    dangerText: '#F09A9A',
    dangerSoft: 'rgba(205, 92, 92, 0.2)'
}

// The same in both themes: solid fills that carry white text, and brand artwork colours.
const shared = {
    link: '#0F814E',
    linkText: '#FFFFFF',
    star: '#E5A93B'
}

const buildTheme = (base, palette, { isDark, cardShadow, raisedShadow, toast }) => ({
    ...base,
    dark: isDark,
    colors: {
        ...base.colors,
        ...shared,
        ...palette,
        border: palette.hairline,
        primary: shared.link,
        statusBar: isDark? 'light' : 'dark',
        ...toast
    },
    backgroundStyle: { backgroundColor: palette.background },
    cardStyle: { backgroundColor: palette.card, borderRadius: 20, boxShadow: cardShadow },
    raisedStyle: { boxShadow: raisedShadow }
})

export const lightTheme = buildTheme(DefaultTheme, light, {
    isDark: false,
    cardShadow: '0 1px 2px rgba(27, 42, 20, 0.10), 0 6px 18px rgba(27, 42, 20, 0.07)',
    raisedShadow: '0 2px 6px rgba(27, 42, 20, 0.16), 0 10px 28px rgba(27, 42, 20, 0.18)',
    toast: { toastBg: '#FAFBF7', toastBorder: 'rgba(15, 129, 78, 0.35)' }
})

export const darkTheme = buildTheme(DarkTheme, dark, {
    isDark: true,
    cardShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.07), 0 2px 8px rgba(0, 0, 0, 0.22)',
    raisedShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.09), 0 10px 30px rgba(0, 0, 0, 0.45)',
    toast: { toastBg: '#2E392E', toastBorder: 'rgba(88, 203, 149, 0.35)' }
})
