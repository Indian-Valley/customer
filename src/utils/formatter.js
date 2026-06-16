
export function formatDateFull(date) {
    let formatted = new Date(date)

    return formatted.toLocaleDateString('en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: 'numeric',
        minute: 'numeric'
    })
}
export function formatDateShort(date) {
    let formatted = new Date(date)

    return formatted.toLocaleDateString('en-GB', {
        hour: 'numeric',
        minute: 'numeric',
        day: 'numeric',
        month: 'numeric'
    })
}