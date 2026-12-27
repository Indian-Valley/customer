import AllergyNotice from '@/src/components/menu/AllergyNotice'
import Banner from '@/src/components/menu/Banner'
import DishRow from '@/src/components/menu/DishRow'
import SurpriseMe from '@/src/components/menu/SurpriseMe'
import Button from '@/src/components/ui/Button'
import Columns from '@/src/components/ui/Columns'
import Icon from '@/src/components/ui/Icon'
import Text from '@/src/components/ui/Text'
import { useLayout } from '@/src/contexts/LayoutContext'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useEffect, useRef } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'

const TWO_COLUMNS_FROM = 560

/** The categories down the left, and the dishes of the chosen one beside them. `basket` floats over the dishes. */
export default function TabletMenu({ menu, categoryId, setCategoryId, width, bottomSpace, basket }) {

    const { cardStyle, colors } = useTheme()
    const { insets, gutter } = useLayout()
    const dishes = useRef(null)

    const index = Math.max(menu.findIndex(({ id }) => id === categoryId), 0)
    const category = menu[index]
    const next = menu[index + 1]

    useEffect(() => { dishes.current?.scrollTo({ y: 0, animated: false }) }, [category.id])

    const sideWidth = width < 700? 216 : 232
    const dishesWidth = width - sideWidth - gutter * 2

    return (
        <View style={styles.menu}>
            <ScrollView showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                        style={[styles.side, { width: sideWidth, borderRightColor: colors.hairline }]}
                        contentContainerStyle={{ gap: 2, padding: 12, paddingBottom: insets.bottom + 12 }}>
                {menu.map(({ id, title, icon }) => {
                    const selected = id === category.id
                    return (
                        <Pressable key={id}
                                   onPress={() => setCategoryId(id)}
                                   accessibilityRole="button"
                                   accessibilityState={{ selected }}
                                   style={({ pressed }) => [styles.category, {
                                       backgroundColor: selected? colors.accentSoft : 'transparent',
                                       opacity: pressed? 0.55 : 1
                                   }]}>
                            <Icon name={icon} size={20} color={selected? colors.accent : colors.muted}/>
                            <Text variant="label" tone={selected? 'accent' : 'text'} numberOfLines={2} style={styles.fill}>{title}</Text>
                        </Pressable>
                    )
                })}
            </ScrollView>

            <View style={styles.fill}>
                <ScrollView ref={dishes}
                            showsVerticalScrollIndicator={false}
                            keyboardShouldPersistTaps="handled"
                            keyboardDismissMode="on-drag"
                            contentContainerStyle={{ gap: 16, padding: gutter, paddingBottom: bottomSpace }}>
                    <Banner title={category.title} text={category.description}><SurpriseMe menu={menu}/></Banner>
                    <AllergyNotice/>

                    <Columns count={dishesWidth >= TWO_COLUMNS_FROM? 2 : 1} gap={12}>
                        {category.dishes.map(dish => <View key={dish.id} style={cardStyle}><DishRow dish={dish}/></View>)}
                    </Columns>

                    {next && <Button variant="soft" title={`Next: ${next.title}`} iconRight="arrow-right" style={styles.next} onPress={() => setCategoryId(next.id)}/>}
                </ScrollView>
                {basket}
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    fill: { flex: 1 },
    menu: { flex: 1, flexDirection: 'row' },
    side: { flexGrow: 0, borderRightWidth: 1 },
    category: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 46, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 14 },
    next: { alignSelf: 'center' }
})
