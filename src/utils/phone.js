// UK phone numbers: 0xxxxxxxxxx or +44xxxxxxxxxx (spaces, dashes and brackets are ignored).
export function normalisePhone(input) {
    return (input || '').trim().replace(/[^0-9+]/g, '')
}

export function isValidPhone(input) {
    return /^(?:0|\+44)\d{9,10}$/.test(normalisePhone(input))
}
