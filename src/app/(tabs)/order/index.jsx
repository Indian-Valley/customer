import DishRow from '@/src/components/DishRow'
import MenuCategoryRow from '@/src/components/MenuCategoryRow'
import CartIcon from '@/src/components/order/CartIcon'
import { useTheme } from '@/src/contexts/ThemeContext'
import { get } from '@/src/storage'
import React, { useEffect, useRef, useState } from 'react'
import { ActivityIndicator, FlatList, Image, ScrollView, Text, View } from 'react-native'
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

    const scrollRef = useRef(null)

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
        applySearchFilter(search)

        setCategorySelected(0)
        setSearch(search)
    }

    const applySearchFilter = (searchTerm) => {
        const searchFilter = (item) => {
            return item.name.includes(searchTerm.toUpperCase())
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
    }

    const scrollToCategory = (category) => {
        if (search) return
        setCategorySelected(category)

        if (category === 0) return
        setTimeout(() => {
            scrollRef.current.scrollToIndex({ animated: true, index: getTabValue(category) })
        }, 100)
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
                <View className="flex-1 items-center z-50 justify-center">
                    <ActivityIndicator size="large" color={colors.primary}/>
                </View>
            ) : (<>

                {search? (<>
                    <ScrollView>
                        {filteredMenu.map(section => (
                            <View key={section.id} className="p-4">
                                <Text style={textStyle} className="text-lg font-bold py-2 text-center">
                                    {section.title}
                                </Text>
                                {
                                    section.data.map(dish => (<DishRow key={dish.id} item={dish}/>))
                                }
                            </View>
                        ))}
                        <View className="w-full h-72"/>
                    </ScrollView>
                </>) : (
                    <FlatList ref={scrollRef}
                              data={menu}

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
                              renderItem={({ item }) => <MenuCategoryRow section={item}
                                                                         active={categorySelected === item.id}
                                                                         setActive={(category) => scrollToCategory(category)}/>}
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