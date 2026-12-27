// Stripe only takes colours as hex: "rgba(43, 77, 23, 0.13)" -> "#212b4d17"
const toHex = rgba => {
    const [red, green, blue, alpha] = rgba.match(/[\d.]+/g).map(Number)
    return '#' + [Math.round(alpha * 255), red, green, blue].map(part => part.toString(16).padStart(2, '0')).join('')
}

/** Google Pay takes real payments only once Google has approved the app, so test payments use its test mode. */
export const googlePayTestMode = publishableKey => publishableKey.startsWith('pk_test_')

/** Adds an Apple Pay or Google Pay button to Stripe's payment pop-up, on phones that have it. */
export const walletOptions = publishableKey => ({
    applePay: { merchantCountryCode: 'GB' },
    googlePay: { merchantCountryCode: 'GB', currencyCode: 'GBP', testEnv: googlePayTestMode(publishableKey) }
})

/** Makes Stripe's payment pop-up match the rest of the app. */
export const paymentSheetAppearance = colors => ({
    shapes: { borderRadius: 14, borderWidth: 1 },
    colors: {
        primary: colors.accent,
        background: colors.card,
        componentBackground: colors.field,
        componentBorder: toHex(colors.hairline),
        componentDivider: toHex(colors.hairline),
        primaryText: colors.text,
        secondaryText: colors.muted,
        componentText: colors.text,
        placeholderText: colors.muted,
        icon: colors.muted,
        error: colors.dangerText
    },
    primaryButton: {
        colors: { background: colors.link, text: colors.linkText, border: colors.link, successBackgroundColor: colors.link },
        shapes: { borderRadius: 25, borderWidth: 0, height: 50 }
    }
})
