import CartIcon from '@/src/components/order/CartIcon'
import DishRow from '@/src/components/order/DishRow'
import DishRowWithOptions from '@/src/components/order/DishRowWithOptions'
import MenuCategoryRow from '@/src/components/order/MenuCategoryRow'
import MenuDivider from '@/src/components/order/MenuDivider'
import MenuHeader from '@/src/components/order/MenuHeader'
import { useTheme } from '@/src/contexts/ThemeContext'
import { get } from '@/src/storage'
import { Icon, Divider } from '@rneui/themed'
import { useEffect, useRef, useState } from 'react'
import { ActivityIndicator, FlatList, Image, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

export default function OrdersScreen() {

    const insets = useSafeAreaInsets()

    const { colors, textStyle, shadowStyle, boxShadowLargeStyle, backgroundStyle } = useTheme()

    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')
    const [menu, setMenu] = useState([])
    const [filteredMenu, setFilteredMenu] = useState([])

    const [categorySelected, setCategorySelected] = useState(0)

    const scrollRef = useRef(null)

    const [searching, setSearching] = useState(false)

    const getTabValue = (category) => {
        return menu.findIndex(item => item.id === category)
    }

    useEffect(() => {

        setLoading(true)

        const loadMenu = async () => {
            const menu = await get('Menu')
            let m = []

            for (const category in menu) {
                m.push({
                    id: menu[category].id,
                    title: menu[category].name,
                    data: menu[category].dishes,
                    description: category.description
                })
            }

            m.sort((a, b) => Number(a.id) > Number(b.id)? 1 : -1)

            setMenu(m)

            setLoading(false)
        }

        loadMenu()
    }, [])

    const searchEntered = (search) => {
        setSearching(true)
        setCategorySelected(0)
        setSearch(search)


        setTimeout(() => {
            applySearchFilter(search)
        }, 250)
    }


    const applySearchFilter = async (searchTerm) => {

        const searchFilter = (item) => {
            if (item.options) {
                for (const option of item.options) {
                    const optionName = (option.prefix? option.prefix + ' ' : '')
                        + item.name + (option.suffix? ' ' + option.suffix : '')
                    if (optionName.includes(searchTerm.toUpperCase())) {
                        return true
                    }
                }
                return false
            } else {
                return item.name.includes(searchTerm.toUpperCase())
            }
        }

        if (!searchTerm || searchTerm === '') {
            return
        }

        let filteredMenu = []

        menu.forEach((category) => {
            let dishes = category.data.filter(searchFilter)
            if (dishes.length > 0) {
                const filteredCategory = {
                    id: category.id,
                    title: category.title,
                    data: dishes,
                    description: category.description
                }
                filteredMenu.push(filteredCategory)
            }
        })

        setFilteredMenu(filteredMenu)

        setSearching(false)
    }

    const scrollToCategory = (category) => {
        if (search) return
        setCategorySelected(category)

        if (category === 0) return
        setTimeout(() => {
            scrollRef.current.scrollToIndex({ animated: true, index: getTabValue(category) })
        }, 250)
    }

    const menuCategoryRowSelected = (category) => {
        setCategorySelected(category)
    }

    return (
        <View style={backgroundStyle} className="flex-1">

            <View className="w-full z-40">
                <MenuHeader menu={menu}
                            categorySelected={categorySelected}
                            setCategorySelected={scrollToCategory}
                            search={search}
                            searchEntered={searchEntered}/>
            </View>

            {loading? (
                <View style={styles.loadingWrap}>
                    <ActivityIndicator size="large" color={colors.link}/>
                    <Text style={[textStyle, styles.loadingText]}>Loading menu…</Text>
                </View>
            ) : (<>

                {search? (
                    searching? (
                        <View style={styles.loadingWrap}>
                            <ActivityIndicator size="large" color={colors.link}/>
                        </View>
                    ) : (
                        <ScrollView showsVerticalScrollIndicator={false}>
                            {filteredMenu.length === 0? (
                                <View style={styles.emptySearch}>
                                    <View style={[styles.emptyIconWrap, { backgroundColor: colors.border + '18' }]}>
                                        <Icon name="search-off" type="material" size={36} color={colors.border}/>
                                    </View>
                                    <Text style={[textStyle, styles.emptyTitle]}>No Results</Text>
                                    <Text style={[textStyle, styles.emptySubtitle]}>
                                        Try a different search term
                                    </Text>
                                </View>
                            ) : (
                                 filteredMenu.map(section => (
                                     <View key={section.id} style={styles.searchSection}>
                                         <View style={styles.searchSectionHeader}>
                                             <View style={[styles.searchSectionDot, { backgroundColor: colors.link }]}/>
                                             <Text style={[textStyle, styles.searchSectionTitle]}>
                                                 {section.title}
                                             </Text>
                                             <Text style={[textStyle, styles.searchSectionCount]}>
                                                 {section.data.length} {section.data.length === 1? 'item' : 'items'}
                                             </Text>
                                         </View>
                                         {
                                             section.data.map(item => item.options?
                                                                      <DishRowWithOptions key={item.id} item={item}/> :
                                                                      <DishRow key={item.id} item={item}/>
                                             )
                                         }
                                     </View>
                                 ))
                             )}
                            <View className="w-full h-72"/>
                        </ScrollView>
                    )
                ) : (
                     <FlatList ref={scrollRef}
                               data={menu}

                               ListHeaderComponent={() =>
                                   <View>
                                       {/* ── Hero Banner ── */}
                                       <View style={styles.heroBanner}>
                                           <Image className="object-center"
                                                  style={{ flex: 1, width: undefined, height: undefined }}
                                                  source={require('@/assets/images/Header-image.png')}/>
                                       </View>

                                       {/* ── Menu Title & Allergy Notice ── */}
                                       <View style={[backgroundStyle, styles.menuTitleWrap]}>
                                           <Text style={[textStyle, styles.menuTitle]}>
                                               Menu
                                           </Text>
                                           <MenuDivider/>


                                           {/* Allergy notice card */}
                                           <View style={[
                                               styles.allergyCard,
                                               { backgroundColor: colors.card },
                                               boxShadowLargeStyle
                                           ]}>
                                               <View style={[styles.allergyIconWrap, { backgroundColor: '#e5a93b22' }]}>
                                                   <Icon name="warning" type="material" size={20} color="#e5a93b"/>
                                               </View>
                                               <View style={styles.allergyTextWrap}>
                                                   <Text style={[textStyle, styles.allergyTitle]}>Allergy
                                                       Information</Text>
                                                   <Text style={[textStyle, styles.allergyBody]}>
                                                       If you have a food allergy or intolerance, please let the
                                                       restaurant know before placing your order via phone, email, or
                                                       the 'Order Notes' section.
                                                   </Text>
                                               </View>
                                           </View>
                                           <Divider/>

                                       </View>
                                   </View>
                               }
                               renderItem={({ item }) => <MenuCategoryRow section={item}
                                                                          active={categorySelected === item.id}
                                                                          setActive={(category) => menuCategoryRowSelected(category)}/>}
                               ListFooterComponent={() =>
                                   <View style={{ backgroundColor: colors.background }} className="w-full h-72 "/>
                               }
                               keyExtractor={item => item.id}
                               extraData={categorySelected}
                     />
                 )}

            </>)
            }

            <CartIcon/>
        </View>
    )

}

const styles = StyleSheet.create({
    // Loading
    loadingWrap: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12
    },
    loadingText: {
        fontSize: 14,
        opacity: 0.5
    },

    // Hero
    heroBanner: {
        width: '100%',
        height: 192
    },
    heroFade: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 60
    },

    // Menu title area
    menuTitleWrap: {
        marginTop: -20,
        paddingHorizontal: 16,
        paddingVertical: 16,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24
    },
    menuTitle: {
        fontSize: 32,
        fontFamily: 'times',
        fontWeight: '800',
        textAlign: 'center',
        paddingVertical: 16,
        letterSpacing: 0.5
    },

    // Allergy card
    allergyCard: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
        padding: 16,
        borderRadius: 16,
        marginHorizontal: 16,
        marginBottom: 32
    },
    allergyIconWrap: {
        width: 36,
        height: 36,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 2
    },
    allergyTextWrap: {
        flex: 1
    },
    allergyTitle: {
        fontSize: 14,
        fontWeight: '700',
        marginBottom: 4
    },
    allergyBody: {
        fontSize: 12,
        opacity: 0.6,
        lineHeight: 18
    },

    // Search results
    searchSection: {
        paddingHorizontal: 8,
        paddingTop: 12
    },
    searchSectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 8,
        paddingBottom: 8
    },
    searchSectionDot: {
        width: 8,
        height: 8,
        borderRadius: 4
    },
    searchSectionTitle: {
        fontSize: 17,
        fontWeight: '700',
        flex: 1
    },
    searchSectionCount: {
        fontSize: 12,
        opacity: 0.5
    },

    // Empty search
    emptySearch: {
        alignItems: 'center',
        paddingTop: 80,
        paddingHorizontal: 32
    },
    emptyIconWrap: {
        width: 72,
        height: 72,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 4
    },
    emptySubtitle: {
        fontSize: 14,
        opacity: 0.5,
        textAlign: 'center'
    }
})