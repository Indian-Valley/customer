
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
    if (isNaN(formatted)) {
        console.log('invalid format date', date)
        try {
            date = date.substring(0, date.indexOf('+'))
            formatted = new Date(date)
        } catch (error) {
            formatted = new Date()
        }
    }

    return formatted.toLocaleDateString('en-GB', {
        hour: 'numeric',
        minute: 'numeric',
        day: 'numeric',
        month: 'numeric'
    })
}