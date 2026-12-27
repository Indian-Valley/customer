/** What to call an address: the customer's own name for it, or its first line. */
export const addressTitle = address => address.label || address.line1

const join = parts => parts.filter(Boolean).join(', ')

// The space in a postcode doesn't break, so it never ends up split over two lines.
const postcode = address => address.postcode?.replace(' ', '\u00a0')

/** The whole address on one line. */
export const fullAddress = address => join([address.line1, address.line2, address.town, postcode(address)])

/** The rest of it on one line, leaving out whatever addressTitle already shows. */
export const addressText = address => join([address.label && address.line1, address.line2, address.town, postcode(address)])
