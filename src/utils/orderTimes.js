// All in minutes since midnight.
const OPENS = 17 * 60
const LAST_ORDER = 22 * 60
const PREPARATION = 40

const clock = minutes => [Math.floor(minutes / 60), minutes % 60].map(part => String(part).padStart(2, '0')).join(':')

export const OPENING_TIME = clock(OPENS)

/**
 * When an order placed at `date` could be ready: as soon as possible (the next 5 minute mark plus
 * preparation), or every quarter of an hour after that until closing. `tomorrow` is set once
 * tonight's last orders have gone.
 */
export function orderTimes(date = new Date()) {
    const now = date.getHours() * 60 + date.getMinutes()
    const tomorrow = now >= LAST_ORDER
    const earliest = (Math.floor(now / 5) + 1) * 5 + PREPARATION
    const asap = tomorrow? OPENS : Math.max(earliest, OPENS)

    const later = []
    for (let time = (Math.floor(asap / 15) + 1) * 15; time <= LAST_ORDER; time += 15) later.push(clock(time))

    return { asap: clock(asap), later, tomorrow, closed: tomorrow || now < OPENS }
}
