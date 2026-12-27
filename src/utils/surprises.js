import { SEARCH_JOKES, SECRETS, SPECIAL_DAYS } from '@/src/constants/fun'
import { showDialog } from '@/src/utils/dialog'
import { bump, cheer } from '@/src/utils/haptics'
import { startShower } from '@/src/utils/shower'
import Toast from 'react-native-toast-message'

// Little things to stumble upon. None of them gets in the way of ordering.

const say = (icon, text1, text2) => Toast.show({ type: 'success', text1, text2, props: { icon } })

// Once is funny. These don't come back until the app is opened again.
const seen = new Set()
const once = (name, surprise) => {
    if (seen.has(name)) return
    seen.add(name)
    surprise()
}

/** Tapping the logo a few times. */
export function rainFood() {
    cheer()
    startShower('food')
    say('weather-pouring', 'It\'s raining naan!', 'Hallelujah.')
}

const FEW = 5, LOTS = 10

/** After putting a dish in the basket, when there are `count` of it. */
export function dishAdded({ name }, count) {
    if (/PHALL|NAGA|VINDALOO/i.test(name)) {
        once('hot', () => {
            bump()
            startShower('chilli')
            say('chili-hot', 'Somebody likes it hot!', 'Keep something cold within reach.')
        })
    } else if (/NAAN/i.test(name) && count === FEW) {
        once('naan', () => {
            bump()
            startShower('naan')
            say('bread-slice', 'That\'s a lot of naan', 'But that\'s naan of our business.')
        })
    } else if (count === LOTS) {
        once('party', () => {
            cheer()
            startShower('confetti')
            say('party-popper', 'Somebody\'s having a party!', 'Save us a plate.')
        })
    }
}

const FLICKS = 6, FLICK_TIME = 5000 // ms
let flicks = []

/** After changing between light and dark. Going back and forth quickly gets a remark. */
export function themeFlicked() {
    const now = Date.now()
    flicks = [...flicks.filter(time => now - time < FLICK_TIME), now]
    if (flicks.length < FLICKS) return
    flicks = []
    say('theme-light-dark', 'Day, night, day, night…', 'Is it dinner time yet?')
}

let secret = Math.floor(Math.random() * SECRETS.length)

/** Tapping the version number on the More page a few times. */
export function tellSecret() {
    cheer()
    startShower('food')
    secret = (secret + 1) % SECRETS.length
    showDialog({
        icon: 'chef-hat',
        tone: 'gold',
        title: 'You\'ve found the chef\'s secrets',
        text: SECRETS[secret],
        actions: [{ title: 'My lips are sealed' }]
    })
}

/** What to say to a search for pizza. Nothing for most searches. */
export function searchJoke(search) {
    const words = search.toUpperCase()
    return SEARCH_JOKES.find(joke => joke.words.some(word => words === word || words.split(/\s+/).includes(word)))
}

/** "Good evening, Sam", or something else on a special day or in the middle of the night. */
export function greeting(name, now = new Date()) {
    const day = `${now.getDate()}/${now.getMonth() + 1}`, hour = now.getHours()
    const late = hour < 4
    const words = SPECIAL_DAYS[`${day}/${now.getFullYear()}`] ?? SPECIAL_DAYS[day] ??
                  (late? 'Midnight snack' : hour < 12? 'Good morning' : hour < 17? 'Good afternoon' : 'Good evening')
    return (name? `${words}, ${name}` : words) + (words === 'Midnight snack'? '?' : '')
}
