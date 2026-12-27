import Icon from '@/src/components/ui/Icon'
import Stepper from '@/src/components/ui/Stepper'
import Text from '@/src/components/ui/Text'
import { useTheme } from '@/src/contexts/ThemeContext'
import { addToCart, numCartItemsById, removeFromCart, selectCartItems } from '@/src/slices/cartSlice'
import { displayName, optionLabel, toBasketItem } from '@/src/utils/menu'
import { money } from '@/src/utils/orders'
import { dishAdded } from '@/src/utils/surprises'
import { memo, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { useDispatch, useSelector } from 'react-redux'

/** A dish with its price and + and − buttons. Dishes that come in several kinds open up to list them. */
function DishRow({ dish }) {
    return dish.options? <DishWithOptions dish={dish}/> : (
        <View style={styles.row}>
            <Words dish={dish} price={money(dish.price)}/>
            <BasketStepper item={toBasketItem(dish)}/>
        </View>
    )
}

export default memo(DishRow)

function DishWithOptions({ dish }) {

    const { colors } = useTheme()
    const [open, setOpen] = useState(false)

    const options = dish.options.map(option => ({ option, item: toBasketItem(dish, option) }))
    const ids = options.map(({ item }) => item.id)
    const inBasket = useSelector(state => selectCartItems(state).filter(item => ids.includes(item.id)).length)

    const prices = options.map(({ item }) => item.price)
    const cheapest = Math.min(...prices)
    const price = (Math.max(...prices) > cheapest? 'from ' : '') + money(cheapest)

    return (
        <View>
            <Pressable onPress={() => setOpen(!open)}
                       accessibilityRole="button"
                       accessibilityState={{ expanded: open }}
                       style={({ pressed }) => [styles.row, { opacity: pressed? 0.55 : 1 }]}>
                <Words dish={dish} price={price} choices={options.length}/>
                <View style={[styles.toggle, { backgroundColor: colors.accentSoft }]}>
                    {inBasket > 0 && !open?
                        <Text variant="label" tone="accent">{inBasket}</Text> :
                        <Icon name={open? 'chevron-up' : 'chevron-down'} size={20} color={colors.accent}/>}
                </View>
            </Pressable>

            {open && (
                <View style={[styles.options, { backgroundColor: colors.field }]}>
                    {options.map(({ option, item }) => (
                        <View key={item.id} style={styles.option}>
                            <Text variant="label" style={styles.fill}>{optionLabel(option)}</Text>
                            <Text variant="label" style={styles.price}>{money(item.price)}</Text>
                            <BasketStepper item={item}/>
                        </View>
                    ))}
                </View>
            )}
        </View>
    )
}

function Words({ dish, price, choices }) {
    return (
        <View style={styles.fill}>
            <Text variant="label">{displayName(dish.name)}</Text>
            <Text variant="small" tone="accent" style={[styles.price, styles.bold]}>
                {price}{choices && ` · ${choices} choices`}
            </Text>
            {dish.description && <Text variant="small">{dish.description}</Text>}
        </View>
    )
}

export function BasketStepper({ item, size }) {
    const dispatch = useDispatch()
    const count = useSelector(state => numCartItemsById(state, item.id))

    const add = () => {
        dispatch(addToCart(item))
        dishAdded(item, count + 1)
    }

    return <Stepper count={count}
                    name={displayName(item.name)}
                    size={size}
                    onAdd={add}
                    onRemove={() => dispatch(removeFromCart({ id: item.id }))}/>
}

const styles = StyleSheet.create({
    fill: { flex: 1, gap: 2 },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingHorizontal: 16, paddingVertical: 12 },
    price: { fontVariant: ['tabular-nums'] },
    bold: { fontWeight: '700' },
    toggle: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
    options: { marginHorizontal: 12, marginBottom: 12, borderRadius: 14, paddingVertical: 4 },
    option: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 50, paddingLeft: 14, paddingRight: 4 }
})
