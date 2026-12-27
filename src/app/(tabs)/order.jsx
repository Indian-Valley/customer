import { BasketPanel, BasketPill } from '@/src/components/menu/Basket'
import PhoneMenu, { CategoryChips, SearchResults } from '@/src/components/menu/PhoneMenu'
import TabletMenu from '@/src/components/menu/TabletMenu'
import { Empty, Loading } from '@/src/components/ui/Feedback'
import Field from '@/src/components/ui/Field'
import Header from '@/src/components/ui/Header/Header'
import { useLayout } from '@/src/contexts/LayoutContext'
import { useTheme } from '@/src/contexts/ThemeContext'
import { loadMenu, searchMenu } from '@/src/utils/menu'
import { searchJoke } from '@/src/utils/surprises'
import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { Keyboard, StyleSheet, View } from 'react-native'

const BASKET_BESIDE_FROM = 1080
const BASKET_WIDTH = 320

export default function MenuScreen() {

    const { backgroundStyle } = useTheme()
    const { contentWidth, compact, insets } = useLayout()

    const [menu, setMenu] = useState(null) // null until loaded
    const [categoryId, setCategoryId] = useState(null)
    const [search, setSearch] = useState('')

    useEffect(() => { loadMenu().then(setMenu) }, [])

    // By then they've finished searching, and the keyboard would cover most of the dishes.
    const chooseCategory = id => {
        Keyboard.dismiss()
        setCategoryId(id)
    }

    // Deferred, so the keyboard stays quick while a long list of results is drawn.
    const query = useDeferredValue(search.trim())
    const results = useMemo(() => query && menu? searchMenu(menu, query) : null, [menu, query])

    const basketBeside = contentWidth >= BASKET_BESIDE_FROM
    const menuWidth = contentWidth - (basketBeside? BASKET_WIDTH : 0)
    const bottomSpace = insets.bottom + (basketBeside? 28 : 96) // clear of the basket button

    const basketPill = !basketBeside && <BasketPill/>

    const searchBox = <Field icon="magnify"
                             placeholder="Search the menu"
                             value={search}
                             onChangeText={setSearch}
                             onClear={() => setSearch('')}
                             autoCorrect={false}
                             returnKeyType="search"
                             style={compact? styles.search : styles.searchWide}/>

    return (
        <View style={[styles.fill, backgroundStyle]}>
            {compact? (
                <Header below={
                    <View style={[styles.tools, { paddingTop: insets.top > 0? 8 : 16 }]}>
                        {searchBox}
                        {menu && !query && <CategoryChips menu={menu} categoryId={categoryId} onSelect={chooseCategory}/>}
                    </View>
                }/>
            ) : <Header title="Menu" right={searchBox}/>}

            <View style={styles.columns}>
                <View style={styles.fill}>
                    {menu === null? (
                        <Loading text="Loading the menu"/>
                    ) : menu.length === 0? (
                        <Empty icon="silverware-fork-knife" title="We couldn't load the menu" text="Please close the app and open it again."/>
                    ) : results?.length === 0? (
                        <NothingFound query={query} setSearch={setSearch}/>
                    ) : results? (
                        <SearchResults results={results} bottomSpace={bottomSpace} maxWidth={720}/>
                    ) : compact? (
                        <PhoneMenu menu={menu} categoryId={categoryId} setCategoryId={chooseCategory} bottomSpace={bottomSpace}/>
                    ) : (
                        <TabletMenu menu={menu} categoryId={categoryId} setCategoryId={chooseCategory} width={menuWidth} bottomSpace={bottomSpace} basket={basketPill}/>
                    )}

                    {(compact || results) && basketPill}
                </View>
                {basketBeside && <BasketPanel width={BASKET_WIDTH}/>}
            </View>
        </View>
    )
}

function NothingFound({ query, setSearch }) {
    const joke = searchJoke(query)
    return joke? (
        <Empty icon="emoticon-wink-outline"
               title={joke.title}
               text={joke.text}
               action={{ title: `Show me ${joke.instead.toLowerCase()}`, variant: 'soft', onPress: () => setSearch(joke.instead) }}/>
    ) : (
        <Empty icon="magnify-close"
               title={`Nothing found for “${query}”`}
               text="Try a different word, or browse the menu instead."
               action={{ title: 'Clear search', variant: 'soft', onPress: () => setSearch('') }}/>
    )
}

const styles = StyleSheet.create({
    fill: { flex: 1 },
    columns: { flex: 1, flexDirection: 'row' },
    tools: { gap: 10, paddingBottom: 10, marginHorizontal: -12 },
    search: { marginHorizontal: 16 },
    searchWide: { width: 300 }
})
