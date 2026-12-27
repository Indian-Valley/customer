const parts = (date, options) => new Intl.DateTimeFormat('en-GB', options).format(date)

const startOfDay = date => new Date(date.getFullYear(), date.getMonth(), date.getDate())

/** "21:32" */
export const formatTime = date => parts(new Date(date), { hour: '2-digit', minute: '2-digit' })

/** "Today", "Yesterday", "Tue 22 Dec", or "22 Dec 2025" once it's a different year. */
export function formatDay(value) {
    const date = new Date(value)
    const now = new Date()
    const daysAgo = Math.round((startOfDay(now) - startOfDay(date)) / (24 * 60 * 60 * 1000))

    if (daysAgo === 0) return 'Today'
    if (daysAgo === 1) return 'Yesterday'
    if (date.getFullYear() !== now.getFullYear()) return parts(date, { day: 'numeric', month: 'short', year: 'numeric' })
    return parts(date, { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '')
}

/** "Tue 22 Dec, 21:32" */
export const formatDateTime = date => `${formatDay(date)}, ${formatTime(date)}`
