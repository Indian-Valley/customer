// UK phone numbers: 0xxxxxxxxxx or +44xxxxxxxxxx (spaces, dashes and brackets are ignored).
export function normalisePhone(input) {
    return (input || '').trim().replace(/[^0-9+]/g, '')
}

export function isValidPhone(input) {
    return /^(?:0|\+44)\d{9,10}$/.test(normalisePhone(input))
}

/** Whether a number can be texted. Only UK mobiles can, the same as on the server. */
export function isMobile(input) {
    return /^(?:0|\+44)7[1-57-9]\d{8}$/.test(normalisePhone(input))
}
