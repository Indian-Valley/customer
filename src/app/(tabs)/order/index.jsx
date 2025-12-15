import DishRow from '@/src/components/DishRow'
import CartIcon from '@/src/components/order/CartIcon'
import { useTheme } from '@/src/contexts/ThemeContext'
import { get } from '@/src/storage'
import { Divider } from '@rneui/themed'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { ActivityIndicator, Image, SectionList, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import MenuDivider from '../../../components/MenuDivider'
import MenuHeader from '../../../components/MenuHeader'

export default function OrdersScreen() {

    const insets = useSafeAreaInsets()

    const { colors, textStyle, shadowStyle, backgroundStyle } = useTheme()

    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')
    const [menu, setMenu] = useState([])
    const [filteredMenu, setFilteredMenu] = useState([])

    const [categorySelected, setCategorySelected] = useState(0)

    const [scrolling, setScrolling] = useState(false)

    const scrollRef = useRef(null)

    const onViewableItemsChanged = useCallback(({ viewableItems }) => {
        // console.log(viewableItems.find(item => item.section))
        const visibleSection = viewableItems.find(item => item.section)?.section?.id
        if (visibleSection && visibleSection > 0) setCategorySelected(visibleSection - 1)
    }, [])

    const viewConfigRef = { viewAreaCoveragePercentThreshold: 40 }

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
            setFilteredMenu(m)
            setLoading(false)
        }

        loadMenu()
    }, [])

    const searchEntered = (search) => {
        setSearch(search)
        applyFilters()
        scrollToCategory(0)
    }

    const searchFilter = (item) => {
        if (search) {
            return item.name.toLowerCase().includes(search.toLowerCase())
        }
        return true
    }

    const applyFilters = () => {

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
    }

    const scrollToCategory = (category) => {
        scrollRef.current.scrollToLocation({ animated: true, sectionIndex: category, itemIndex: 0 })
        setCategorySelected(category)
    }

    const scrollToCategoryBackup = () => {
        setScrolling(true)

        // setTimeout(() => scrollRef.current.scrollToLocation({ animated: true, sectionIndex: categorySelected/2,
        // itemIndex: 0 }), 1000) scrollRef.current.scrollToLocation({ animated: true, sectionIndex: categorySelected,
        // itemIndex: 0 })
    }

    return (
        <View style={backgroundStyle} className="flex-1">

            <View className="w-full z-40">
                <MenuHeader menu={filteredMenu} categorySelected={categorySelected}
                            setCategorySelected={scrollToCategory} searchEntered={searchEntered}/>
            </View>

            {loading? (
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color={colors.primary}/>
                </View>
            ) : (<>

                <SectionList ref={scrollRef}
                             sections={filteredMenu}
                             stickySectionHeadersEnabled={false}

                             onViewableItemsChanged={onViewableItemsChanged}
                             viewabilityConfig={viewConfigRef}

                             getItemLayout={(data, index) => ({
                                 length: filteredMenu.length,
                                 offset: 50 * index,
                                 index
                             })}

                             ListHeaderComponent={() =>
                                 <View>
                                     <View className="w-full h-48">
                                         <Image className="object-center"
                                                style={{ flex: 1, width: undefined, height: undefined }}
                                                source={require('@/assets/images/Header-image.png')}/>
                                     </View>
                                     <View style={backgroundStyle} className="-mt-5 p-4 rounded-t-3xl">
                                         <Text style={textStyle} className="text-3xl py-4 font-bold text-center">
                                             Menu
                                         </Text>

                                         <MenuDivider/>

                                         <Text style={textStyle} className="text-sm pb-3 text-center">
                                             If you have, or someone you're ordering for has, a food allergy or
                                             intolerance,
                                             please make sure the restaurant knows before placing your order.
                                         </Text>
                                         <Text style={textStyle} className="text-sm pb-3 text-center">
                                             You can do this by phone, email, or leaving a message in the
                                             'Order Notes' section.
                                         </Text>
                                         <MenuDivider style={{ transform: [{ rotate: '180deg' }] }}/>

                                     </View>
                                 </View>
                             }

                             renderSectionHeader={({ section: { title } }) => (
                                 <View className="w-full p-4" style={backgroundStyle}>
                                     <Text style={textStyle}
                                           className="font-extrabold text-3xl pb-2 text-center">{title}</Text>
                                     <Divider inset={true} insetType="middle"/>
                                 </View>
                             )}
                             renderItem={({ item, index, section }) => <DishRow item={item}/>}
                             ListFooterComponent={() =>
                                 <View style={{ backgroundColor: colors.background }} className="w-full h-72 "/>
                             }
                             keyExtractor={item => item.id}
                />
            </>)}

            {scrolling?

                <View className="absolute w-full h-full left-0 bottom-0 flex-col items-center justify-evenly">
                    <View className="left-0 top-0 w-full absolute h-full bg-black opacity-50"/>
                    <ActivityIndicator size="large" color={colors.primary}/>
                </View>
                : null
            }

            <CartIcon/>
        </View>
    )

}