import { useSyncExternalStore } from 'react'

let waiting = [], count = 0
const listeners = new Set()

const update = dialogs => {
    waiting = dialogs
    listeners.forEach(listener => listener())
}

/**
 * Tells or asks the customer something, in the app's own style. Only the questions that belong to
 * the phone itself, like allowing notifications, look like the phone's.
 *
 * `actions` are the buttons, from top to bottom: { title, variant, onPress }. Without any there's
 * just an OK. Tapping beside it or going back closes it too, unless an answer is `needed`.
 */
export function showDialog(dialog) {
    if (waiting.some(({ title }) => title === dialog.title)) return // the same thing went wrong twice
    update([...waiting, { ...dialog, key: ++count }])
}

export const closeDialog = () => update(waiting.slice(1))

export const CANCEL = { title: 'Cancel', variant: 'plain' }

const subscribe = listener => {
    listeners.add(listener)
    return () => listeners.delete(listener)
}

/** The dialog to show now. The others wait until it's closed. */
export const useDialog = () => useSyncExternalStore(subscribe, () => waiting[0])
