import { pence } from '@/src/utils/orders'

/** 10% off orders that are collected and paid for in cash, from £12. Set meals are left out of it. */
export const COLLECTION_OFFER = { share: 0.1, from: 12 }

/**
 * What the collection offer takes off these basket items. `missing` is how much more there has to
 * be in the basket to get it.
 */
export function collectionOffer(items) {
    const included = pence(items.reduce((total, { price, setMeal }) => setMeal? total : total + price, 0))
    const missing = pence(Math.max(0, COLLECTION_OFFER.from - included))
    return {
        discount: missing === 0? pence(included * COLLECTION_OFFER.share) : 0,
        missing,
        hasSetMeal: items.some(({ setMeal }) => setMeal)
    }
}
