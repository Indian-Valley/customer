import { formatTime } from '@/src/utils/formatter'
import { displayName } from '@/src/utils/menu'

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR

export const money = amount => `£${Number(amount ?? 0).toFixed(2)}`

/** Rounds away the tiny errors that come from adding up prices: 0.1 + 0.2 = 0.30000000000000004 */
export const pence = amount => Math.round(amount * 100) / 100

/**
 * Orders still being cooked or on their way. One the restaurant forgot to mark as finished stops
 * counting after a day.
 */
export const isLive = order => order.status !== 'COMPLETED' && Date.now() - new Date(order.created_at) < DAY

export const newestFirst = (a, b) => new Date(b.created_at) - new Date(a.created_at)

export const itemCount = order => order.items.reduce((total, item) => total + item.quantity, 0)

/** "Chicken Korma, Pilau Rice + 3 more" */
export function itemsPreview(order, show = 2) {
    const names = order.items.slice(0, show).map(item => displayName(item.name)).join(', ')
    return order.items.length > show? `${names} + ${order.items.length - show} more` : names
}

/** What an old order asked of the kitchen. Its notes end with any directions for the driver. */
export function kitchenNotes(order, address) {
    const notes = order.notes?.trim() ?? '', directions = address?.delivery_notes?.trim()
    return directions && notes.endsWith(directions)? notes.slice(0, -directions.length).trim() : notes
}

// An order that came in after last orders is for the next day.
function dueDate(order) {
    const [hours, minutes] = order.target_time.split(':').map(Number)
    const placed = new Date(order.created_at)
    const due = new Date(placed)
    due.setHours(hours, minutes, 0, 0)
    if (due < placed) due.setDate(due.getDate() + 1)
    return due
}

/** When an order will be ready: "Around 17:40", "18:30", "17:00 tomorrow". */
export function dueTime(order) {
    const due = dueDate(order)
    const now = new Date()
    const tomorrow = due > now && due.toDateString() !== now.toDateString()
    return `${order.is_asap? 'Around ' : ''}${formatTime(due)}${tomorrow? ' tomorrow' : ''}`
}

const STATUSES = {
    'PENDING': { step: 1, icon: 'chef-hat', text: 'Being prepared', message: 'Your order is being prepared.' },
    'DELIVERING': { step: 2, icon: 'moped', text: 'On its way to you', message: 'Your order is on its way!' },
    'READY TO COLLECT': { step: 2, icon: 'food-takeout-box', text: 'Ready to collect', message: 'Your order is ready to collect!' },
    'COMPLETED': { step: 3, icon: 'check-circle', text: 'Completed', message: 'Your order is complete. Enjoy!' }
}

/** A status in words: how many of the 3 steps are done, an icon, a short `text` and a `message`. */
export const orderStatus = status =>
    STATUSES[status] ?? { ...STATUSES.PENDING, message: 'The status of your order has changed.' }

/** The same for an order, which also says when the kitchen won't have started on it yet. */
export function orderProgress(order) {
    const progress = orderStatus(order.status)
    return progress.step === 1 && dueDate(order) - Date.now() > HOUR?
        { ...progress, icon: 'receipt-text-check', text: 'Order received' } : progress
}

/** What an order cost, line by line. `other` is how the server stores the parts of the total. */
export function orderCosts({ other, total_price: total }) {
    const costs = [
        ['Subtotal', other?.['Subtotal']],
        ['Delivery', other?.['Delivery Fee']],
        ['Service fee', other?.['Service Fee']],
        ['Discount', other?.['Discounts'], true],
        ['Rewards points', (other?.['Points Redeemed'] ?? 0) / 100, true]
    ]
    return { costs: costs.filter(([, amount]) => amount), total }
}
