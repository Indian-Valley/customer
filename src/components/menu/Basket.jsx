import { BasketStepper } from '@/src/components/menu/DishRow'
import Button from '@/src/components/ui/Button'
import { Hairline } from '@/src/components/ui/Card'
import { Empty } from '@/src/components/ui/Feedback'
import Icon from '@/src/components/ui/Icon'
import { Divided } from '@/src/components/ui/Row'
import Text from '@/src/components/ui/Text'
import { spaceBelow, useLayout } from '@/src/contexts/LayoutContext'
import { useTheme } from '@/src/contexts/ThemeContext'
import useCheckout from '@/src/hooks/useCheckout'
import { numCartItems, selectCartLines, selectCartTotal } from '@/src/slices/cartSlice'
import { displayName } from '@/src/utils/menu'
import { money } from '@/src/utils/orders'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated'
import { useSelector } from 'react-redux'

/** What's in the basket so far, one line per dish. */
export function BasketLines() {
    const lines = useSelector(selectCartLines)
    return (
        <Divided>
            {lines.map(line => (
                <View key={line.id} style={styles.line}>
                    <View style={styles.fill}>
                        <Text variant="label">{displayName(line.name)}</Text>
                        <Text variant="small" style={styles.amount}>
                            {money(line.price * line.quantity)}{line.quantity > 1 && ` · ${money(line.price)} each`}
                        </Text>
                    </View>
                    <BasketStepper size={32} item={{ id: line.id, name: line.name, price: line.price }}/>
                </View>
            ))}
        </Divided>
    )
}

/** Floats over the menu once there's something in the basket. */
export function BasketPill() {

    const { colors, raisedStyle } = useTheme()
    const { insets, gutter } = useLayout()
    const checkout = useCheckout()
    const count = useSelector(numCartItems)
    const total = useSelector(selectCartTotal)

    if (count === 0) return null

    return (
        <Animated.View entering={FadeInDown.duration(220)}
                       exiting={FadeOutDown.duration(160)}
                       pointerEvents="box-none"
                       style={[styles.pillArea, { bottom: insets.bottom + 14, left: gutter, right: gutter }]}>
            <Pressable onPress={checkout}
                       accessibilityRole="button"
                       accessibilityLabel={`Checkout, ${count} ${count === 1? 'item' : 'items'}, ${money(total)}`}
                       style={({ pressed }) => [styles.pill, raisedStyle, { backgroundColor: colors.link, opacity: pressed? 0.85 : 1 }]}>
                <View style={styles.pillCount}><Text variant="label" tone="onFill" maxFontSizeMultiplier={1.1}>{count}</Text></View>
                <Text variant="heading" tone="onFill" style={styles.fill}>Checkout</Text>
                <Text variant="heading" tone="onFill" style={styles.amount}>{money(total)}</Text>
                <Icon name="chevron-right" color={colors.linkText}/>
            </Pressable>
        </Animated.View>
    )
}

/** The basket down the side of the menu, where there's room for it. */
export function BasketPanel({ width }) {

    const { colors } = useTheme()
    const { insets } = useLayout()
    const checkout = useCheckout()
    const count = useSelector(numCartItems)
    const total = useSelector(selectCartTotal)

    return (
        <View style={[styles.panel, { width: width + insets.right, paddingRight: insets.right, backgroundColor: colors.card, borderLeftColor: colors.hairline }]}>
            <View style={styles.panelTitle}>
                <Text variant="title" accessibilityRole="header" style={styles.fill}>Your basket</Text>
                {count > 0 && <Text variant="small">{count} {count === 1? 'item' : 'items'}</Text>}
            </View>
            <Hairline inset={0}/>

            {count === 0? (
                <Empty icon="basket-outline" title="Nothing here yet" text="Add a dish and it will show up here." style={styles.fill}/>
            ) : (<>
                <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={styles.fill}><BasketLines/></ScrollView>
                <Hairline inset={0}/>
                <View style={[styles.panelFooter, { paddingBottom: spaceBelow(insets, 16) }]}>
                    <View style={styles.subtotal}>
                        <Text tone="muted">Subtotal</Text>
                        <Text variant="heading" style={styles.amount}>{money(total)}</Text>
                    </View>
                    <Button title="Checkout" iconRight="arrow-right" onPress={checkout}/>
                </View>
            </>)}
        </View>
    )
}

const styles = StyleSheet.create({
    fill: { flex: 1 },
    amount: { fontVariant: ['tabular-nums'] },
    line: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },

    pillArea: { position: 'absolute', alignItems: 'center' },
    pill: { flexDirection: 'row', alignItems: 'center', gap: 12, width: '100%', maxWidth: 480, height: 56, paddingLeft: 12, paddingRight: 14, borderRadius: 28 },
    pillCount: { minWidth: 32, height: 32, paddingHorizontal: 8, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0, 0, 0, 0.2)' },

    panel: { borderLeftWidth: 1 },
    panelTitle: { flexDirection: 'row', alignItems: 'baseline', paddingHorizontal: 16, paddingVertical: 16 },
    panelFooter: { gap: 14, padding: 16 },
    subtotal: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }
})
