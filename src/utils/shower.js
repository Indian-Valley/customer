import { useSyncExternalStore } from 'react'

let shower = null, count = 0
const listeners = new Set()

const update = next => {
    shower = next
    listeners.forEach(listener => listener())
}

/** Drops things down the screen for a moment: 'food', 'naan', 'chilli' or 'confetti'. */
export const startShower = kind => update({ kind, key: ++count })

export const endShower = () => update(null)

const subscribe = listener => {
    listeners.add(listener)
    return () => listeners.delete(listener)
}

export const useShower = () => useSyncExternalStore(subscribe, () => shower)
