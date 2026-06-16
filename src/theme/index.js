import { StyleSheet } from 'react-native';

import { DefaultTheme, DarkTheme } from '@react-navigation/native'

const themeColors = {
    background: '#DCE0D9',
    backgroundDark: '#040a02',

    primary: '#2B4D17',
    primaryDark: '#b9b9b9',
    dark: '#0D1B2A',
    darkLight: '',

    text: '#3a3a3a',
    textDark: '#F7F7F2',
    defaultText: '#767676',

    secondary: '#177E89',
    secondaryDark: '#0A3135',

    action: '#26A96C',
}

export const lightTheme = {
    ...DefaultTheme,
    dark: false,
    colors: {
        ...DefaultTheme.colors,
        text: themeColors.text,
        defaultText: themeColors.defaultText,
        card: '#f9f9f9',
        border: '#9F9F9F',
        primary: themeColors.primary,
        background: themeColors.background,
        link: themeColors.action,
        linkDeselected: '#c6c6c6',
        linkText: '#ffffff',
        linkDeselectedText: '#223322',
        toastBg: 'rgba(230,230,230,0.7)',
        toastTitle: '#222222',
        toastText: '#444444',
        toastBorder: '#C9C9C9',
        danger: '#CD5C5C',
        help: '#c59647'
    },
    shadowStyle: StyleSheet.create({
        shadowColor: '#15290c',
        shadowOpacity: 0.2,
        shadowRadius: 10,
        elevation: 4,
    }),
    textStyle: StyleSheet.create({
        color: themeColors.text
    }),
    backgroundStyle: StyleSheet.create({
        backgroundColor: themeColors.background
    })
}

export const darkTheme = {
    ...DarkTheme,
    dark: true,
    colors: {
        ...DarkTheme.colors,
        text: themeColors.textDark,
        defaultText: themeColors.defaultText,
        card: '#1b221b',
        border: '#b3b3b3',
        primary: themeColors.primaryDark,
        background: themeColors.backgroundDark,
        link: themeColors.action,
        linkText: '#ffffff',
        linkDeselected: '#c6c6c6',
        linkDeselectedText: '#223322',
        toastBg: 'rgba(10,10,10,0.7)',
        toastTitle: '#EFEFEF',
        toastText: '#ABABAB',
        toastBorder: '#C9C9C9',
        danger: '#CD5C5C',
        help: '#c59647'
    },
    shadowStyle: StyleSheet.create({
        shadowColor: '#505f50',
        shadowOpacity: 0.4,
        shadowRadius: 4,
        elevation: 4,
    }),
    textStyle: StyleSheet.create({
        color: themeColors.textDark
    }),
    backgroundStyle: StyleSheet.create({
        backgroundColor: themeColors.backgroundDark
    })
}
