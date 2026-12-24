import { StyleSheet } from 'react-native';

import { DefaultTheme, DarkTheme } from 'expo-router/react-navigation'

const themeColors = {
    background: '#e6e6e6',
    backgroundDark: '#191e19',

    primary: '#2B4D17',
    primaryDark: '#b9b9b9',
    dark: '#0D1B2A',
    darkLight: '',

    text: '#3a3a3a',
    textDark: '#F7F7F2',
    defaultText: '#767676',

    secondary: '#177E89',
    secondaryDark: '#0A3135',

    action: '#0f814e',
}

export const lightTheme = {
    ...DefaultTheme,
    dark: false,
    colors: {
        ...DefaultTheme.colors,
        statusBar: 'dark',
        text: themeColors.text,
        defaultText: themeColors.defaultText,
        card: '#f0f5f0',
        border: '#9F9F9F',
        primary: themeColors.primary,
        background: themeColors.background,
        link: themeColors.action,
        linkDeselected: '#c6c6c6',
        linkText: '#ffffff',
        linkDeselectedText: '#223322',
        toastBg: '#dcf4dc',
        toastTitle: '#222222',
        toastText: '#444444',
        toastBorder: '#c0ffb3',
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
    }),
    boxShadowSmallStyle: StyleSheet.create({
        boxShadow: '#ffffff30 0 1px 2px inset, ' +
            '#00000030 0 1px 2px, '+
            '#00000015 0 2px 4px'
    }),
    boxShadowStyle: StyleSheet.create({
        boxShadow: '#ffffff30 0 1px 2px inset, ' +
            '#00000030 0 2px 4px, '+
            '#00000015 0 4px 8px'
    }),
    boxShadowLargeStyle: StyleSheet.create({
        boxShadow: '#ffffff30 0 1px 2px inset, ' +
            '#00000030 0 4px 6px, '+
            '#00000015 0 6px 10px'
    }),
    insetShadowStyle: StyleSheet.create({
        boxShadow: '#00000030 3px 3px 6px 0px inset, ' +
            '#CCDBE820 -2px -2px 4px 1px inset, '+
            '#00000015 0 6px 10px',
    })
}

export const darkTheme = {
    ...DarkTheme,
    dark: true,
    colors: {
        ...DarkTheme.colors,
        statusBar: 'light',
        text: themeColors.textDark,
        defaultText: themeColors.defaultText,
        card: '#252e25',
        border: '#b3b3b3',
        primary: themeColors.primaryDark,
        background: themeColors.backgroundDark,
        link: themeColors.action,
        linkText: '#ffffff',
        linkDeselected: '#c6c6c6',
        linkDeselectedText: '#223322',
        toastBg: '#2c3c2c',
        toastTitle: '#EFEFEF',
        toastText: '#ABABAB',
        toastBorder: '#1a271a',
        danger: '#CD5C5C',
        help: '#c59647'
    },
    shadowStyle: StyleSheet.create({
        shadowColor: '#505f50',
        shadowOpacity: 0.5,
        shadowRadius: 4,
        elevation: 4,
    }),
    boxShadowSmallStyle: StyleSheet.create({
        boxShadow: '#ffffff30 0 1px 2px inset, ' +
            '#00000030 0 1px 2px, '+
            '#00000015 0 2px 4px'
    }),
    boxShadowStyle: StyleSheet.create({
        boxShadow: '#ffffff30 0 1px 2px inset, ' +
            '#00000030 0 2px 4px, '+
            '#00000015 0 4px 8px'
    }),
    boxShadowLargeStyle: StyleSheet.create({
        boxShadow: '#ffffff30 0 1px 2px inset, ' +
            '#00000030 0 4px 6px, '+
            '#00000015 0 6px 10px'
    }),
    insetShadowStyle: StyleSheet.create({
        boxShadow: '#00000030 3px 3px 6px 0px inset, ' +
            '#CCDBE820 -2px -2px 4px 1px inset, '+
            '#00000015 0 6px 10px',
    }),
    textStyle: StyleSheet.create({
        color: themeColors.textDark
    }),
    backgroundStyle: StyleSheet.create({
        backgroundColor: themeColors.backgroundDark
    })
}
