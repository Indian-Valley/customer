import { get } from '@/src/storage'
import { everySpelling, nearlyIncludes, usualSpelling } from '@/src/utils/spelling'

// A picture for each category, matched on a word in its name. Anything new gets the last one.
const CATEGORY_ICONS = [
    [/starter/i, 'food-drumstick'],
    [/chef/i, 'chef-hat'],
    [/special/i, 'star-four-points'],
    [/tandoori/i, 'grill'],
    [/biryani/i, 'pot-mix'],
    [/masala/i, 'pot-steam'],
    [/jalfr/i, 'chili-hot'],
    [/kor?rai/i, 'fire'],
    [/passanda/i, 'fruit-grapes'],
    [/balti/i, 'bowl-mix'],
    [/traditional/i, 'silverware-variant'],
    [/sauce/i, 'pot'],
    [/vegetable/i, 'leaf'],
    [/english/i, 'french-fries'],
    [/rice/i, 'rice'],
    [/naan|bread/i, 'bread-slice'],
    [/set meal/i, 'food-takeout-box'],
    [/drink/i, 'bottle-soda'],
    [/extra/i, 'shaker'],
    [/./, 'silverware-fork-knife']
]

// Categories by their id.
const MAINS = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
const SET_MEALS = 18

const SMALL_WORDS = ['and', 'for', 'in', 'of', 'or', 'the', 'with']

const tidy = name => name.trim().replace(/\s+/g, ' ')

/** The menu is written in capitals, which suits the kitchen. "KING PRAWN KORMA" -> "King Prawn Korma" */
export function displayName(name) {
    return tidy(name).split(' ').map((word, i) => {
        if (/\d/.test(word)) return word // sizes: (330ml), (1.25L)
        const lower = word.toLowerCase()
        if (i > 0 && SMALL_WORDS.includes(lower)) return lower
        return lower.replace(/[a-z]/, letter => letter.toUpperCase())
    }).join(' ')
}

const fullName = (dish, option) => tidy([option?.prefix, dish.name, option?.suffix].filter(Boolean).join(' '))

/** What goes in the basket for a dish, or for one of its options (chicken, lamb, side, main...). */
export function toBasketItem(dish, option) {
    return {
        id: option? `${dish.id}.${option.id}` : dish.id,
        name: dish.orderName ?? fullName(dish, option),
        price: Number(dish.price) + Number(option?.price_modifier ?? 0),
        setMeal: dish.category === SET_MEALS // they're left out of the offers
    }
}

/** "Chicken", "Side", "With Naan": just the part of the name that the options differ in. */
export function optionLabel(option) {
    const label = displayName([option.prefix, option.suffix].filter(Boolean).join(' ').replace(/[()]/g, ''))
    return label.replace(/^with\b/, 'With')
}

/** The saved menu, in order: [{ id, title, description, icon, dishes }]. */
export async function loadMenu() {
    const categories = Object.values(await get('Menu') ?? {})

    // A few dishes are both a starter and a main, at different prices. Orders show a dish by its
    // name, so those need their category in it to tell which one it was.
    const counts = {}
    for (const { dishes } of categories) {
        for (const dish of dishes) counts[tidy(dish.name)] = (counts[tidy(dish.name)] ?? 0) + 1
    }

    return categories
        .map(category => ({
            id: category.id,
            title: category.name,
            description: category.description,
            icon: CATEGORY_ICONS.find(([word]) => word.test(category.name))[1],
            dishes: category.dishes.map(dish => counts[tidy(dish.name)] > 1?
                { ...dish, orderName: `${tidy(dish.name)} (${category.name.toUpperCase()})` } : dish)
        }))
        .sort((a, b) => a.id - b.id)
}

/** Every main course, once for each kind it comes in: { item, icon, description, category }. */
export const everyMain = menu => menu
    .filter(({ id }) => MAINS.includes(id))
    .flatMap(({ dishes, icon, title }) => dishes.flatMap(dish => (dish.options ?? [undefined]).map(option => ({
        item: toBasketItem(dish, option),
        icon,
        description: dish.description,
        category: title
    }))))

/**
 * The part of the menu that matches a search, including the names of options ("lamb korma"). Any
 * usual spelling will do, and if nothing matches it looks for dishes that nearly do.
 */
export function searchMenu(menu, search) {
    const words = search.toUpperCase().split(/\s+/).filter(Boolean)

    const find = matches => menu
        .map(category => ({
            ...category,
            dishes: category.dishes.filter(dish => (dish.options ?? [undefined]).some(option => {
                const name = everySpelling(fullName(dish, option))
                return words.every(word => matches(name, word))
            }))
        }))
        .filter(category => category.dishes.length > 0)

    const found = find((name, word) => name.includes(word))
    return found.length > 0? found : find((name, word) => name.includes(word) || nearlyIncludes(name, word))
}

/** Finds the dishes of an old order on today's menu. `missing` holds the names that have gone. */
export function findOrderedItems(menu, orderItems) {
    const items = [], missing = []
    const forSale = menu.flatMap(category => category.dishes.flatMap(dish =>
        (dish.options ?? [undefined]).map(option => {
            const item = toBasketItem(dish, option)
            return { item, names: [item.name, fullName(dish, option)].map(usualSpelling) }
        })
    ))

    for (const ordered of orderItems) {
        // Orders placed before version 1.01 (15) don't say which dish it was, only its name back then.
        const name = usualSpelling(tidy(ordered.name))
        const found = forSale.filter(({ item, names }) => ordered.id? String(item.id) === ordered.id : names.includes(name))
        const match = found.find(({ item }) => item.price === ordered.price) ?? found[0]
        if (match) {
            for (let i = 0; i < ordered.quantity; i++) items.push(match.item)
        } else {
            missing.push(displayName(ordered.name))
        }
    }

    return { items, missing }
}
