/** What a password needs, and whether `password` has it. */
export const passwordRules = password => [
    { text: '6+ characters', met: password.length >= 6 },
    { text: 'A lowercase letter', met: /[a-z]/.test(password) },
    { text: 'A capital letter', met: /[A-Z]/.test(password) },
    { text: 'A number', met: /[0-9]/.test(password) }
]

export const isGoodPassword = password => passwordRules(password).every(({ met }) => met)
