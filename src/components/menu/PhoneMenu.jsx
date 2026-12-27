import AllergyNotice from '@/src/components/menu/AllergyNotice'
import Banner from '@/src/components/menu/Banner'
import DishRow from '@/src/components/menu/DishRow'
import SurpriseMe from '@/src/components/menu/SurpriseMe'
import { Chip } from '@/src/components/ui/Choice'
import { Hairline } from '@/src/components/ui/Card'
import Icon, { IconTile } from '@/src/components/ui/Icon'
import { Divided } from '@/src/components/ui/Row'
import Text from '@/src/components/ui/Text'
import { useLayout } from '@/src/contexts/LayoutContext'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'

const dishCount = dishes => `${dishes.length} ${dishes.length === 1? 'dish' : 'dishes'}`

/** The categories as cards that open one at a time. */
export default function PhoneMenu({ menu, categoryId, setCategoryId, bottomSpace }) {

    const { gutter } = useLayout()
    const scroller = useRef(null)
    const jumpTo = useRef(null)

    // Opening one category closes another, which moves everything below it. So wait for the new
    // positions before scrolling the chosen one to the top.
    useLayoutEffect(() => { jumpTo.current = categoryId }, [categoryId])

    const onCategoryLayout = (id, y) => {
        if (jumpTo.current !== id) return
        jumpTo.current = null
        scroller.current?.scrollTo({ y: y - 12, animated: true })
    }

    return (
        <ScrollView ref={scroller}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    keyboardDismissMode="on-drag"
                    contentContainerStyle={{ gap: 10, padding: gutter, paddingBottom: bottomSpace }}>
            <Banner title="Our menu" text={`${menu.reduce((total, { dishes }) => total + dishes.length, 0)} dishes to try`}>
                <SurpriseMe menu={menu}/>
            </Banner>
            <AllergyNotice/>

            {menu.map(category => (
                <View key={category.id} onLayout={e => onCategoryLayout(category.id, e.nativeEvent.layout.y)}>
                    <Category category={category}
                              open={category.id === categoryId}
                              onPress={() => setCategoryId(category.id === categoryId? null : category.id)}/>
                </View>
            ))}
        </ScrollView>
    )
}

function Category({ category: { title, description, icon, dishes }, open, onPress }) {
    const { cardStyle, colors } = useTheme()
    return (
        <View style={cardStyle}>
            <Pressable onPress={onPress}
                       accessibilityRole="button"
                       accessibilityState={{ expanded: open }}
                       style={({ pressed }) => [styles.category, { opacity: pressed? 0.55 : 1 }]}>
                <IconTile name={icon}/>
                <View style={styles.fill}>
                    <Text variant="heading">{title}</Text>
                    <Text variant="small">{dishCount(dishes)}</Text>
                </View>
                <Icon name={open? 'chevron-up' : 'chevron-down'} color={colors.muted}/>
            </Pressable>

            {open && (<>
                {description && <Text variant="small" style={styles.description}>{description}</Text>}
                <Hairline/>
                <Divided>{dishes.map(dish => <DishRow key={dish.id} dish={dish}/>)}</Divided>
            </>)}
        </View>
    )
}

/** The row of categories under the search box. */
export function CategoryChips({ menu, categoryId, onSelect }) {

    const scroller = useRef(null)
    const positions = useRef({})

    const scrollTo = (x, animated) => scroller.current?.scrollTo({ x: x - 16, animated })

    useEffect(() => {
        const x = positions.current[categoryId]
        if (x !== undefined) scrollTo(x, true)
    }, [categoryId])

    // The row goes away during a search, so it can come back with a category chosen already.
    const onChipLayout = (id, x) => {
        positions.current[id] = x
        if (id === categoryId) scrollTo(x, false)
    }

    return (
        <ScrollView ref={scroller}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={styles.chips}>
            {menu.map(({ id, title }) => (
                <View key={id} onLayout={e => onChipLayout(id, e.nativeEvent.layout.x)}>
                    <Chip label={title} selected={id === categoryId} onPress={() => onSelect(id)}/>
                </View>
            ))}
        </ScrollView>
    )
}

/** What a search found, under the category each dish is in. */
export function SearchResults({ results, bottomSpace, maxWidth }) {
    const { cardStyle } = useTheme()
    const { gutter } = useLayout()
    return (
        <ScrollView showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    keyboardDismissMode="on-drag"
                    contentContainerStyle={[styles.results, { padding: gutter, paddingBottom: bottomSpace }]}>
            {results.map(({ id, title, dishes }) => (
                <View key={id} style={[styles.result, { maxWidth }]}>
                    <View style={styles.resultTitle}>
                        <Text variant="heading" style={styles.fill}>{title}</Text>
                        <Text variant="small">{dishCount(dishes)}</Text>
                    </View>
                    <View style={cardStyle}>
                        <Divided>{dishes.map(dish => <DishRow key={dish.id} dish={dish}/>)}</Divided>
                    </View>
                </View>
            ))}
        </ScrollView>
    )
}

const styles = StyleSheet.create({
    fill: { flex: 1 },
    category: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
    description: { paddingHorizontal: 16, paddingBottom: 14 },
    chips: { gap: 8, paddingHorizontal: 16, paddingVertical: 4 },
    results: { alignItems: 'center', gap: 22 },
    result: { width: '100%', gap: 8 },
    resultTitle: { flexDirection: 'row', alignItems: 'baseline', paddingHorizontal: 4 }
})
