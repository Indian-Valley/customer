import { useTheme } from '@/src/contexts/ThemeContext'
import { Icon, Tab } from '@rneui/themed'
import { StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useSelector } from 'react-redux'
import { selectDeliveryAddress, selectIsASAP, selectOrderTime, selectOrderType } from '../slices/orderDetailsSlice'
import Input from './Input'

export default function MenuHeader({ menu, categorySelected, setCategorySelected, search, searchEntered }) {

    const insets = useSafeAreaInsets()

    const { colors, textStyle, shadowStyle } = useTheme()

    const orderType = useSelector(selectOrderType)
    const selectedTime = useSelector(selectOrderTime)
    const selectedAddress = useSelector(selectDeliveryAddress)
    const isASAP = useSelector(selectIsASAP)

    const getTabValue = (category) => {
        if (category <= 0) return 100
        return menu.findIndex(item => item.id === category)
    }

    return (
        <View className="relative border-gray-500"
              style={{
                  backgroundColor: colors.card,
                  borderBottomWidth: StyleSheet.hairlineWidth,
                  paddingTop: insets.top
              }}>
            <View className="pb-4">
                <Input icon={<Icon name="search" size={24} color={colors.text}/>}
                       placeholder="Search menu..."
                       onChangeText={val => searchEntered(val)}
                       autoCapitalize
                       autoComplete={false}
                       clearButtonMode="always"/>

                {search? (
                    <View className="flex-row items-center justify-between px-4 pt-2">
                        <Text style={textStyle} className="font-bold text-xl">Search Results</Text>
                    </View>
                ) : (<Tab value={getTabValue(categorySelected)}
                          onChange={(e) => setCategorySelected(menu[e].id)}
                          scrollable
                          disableIndicator
                          variant="default"
                          buttonStyle={(active) => ({
                              backgroundColor: active? colors.link : colors.card,
                              borderColor: colors.link,
                              borderWidth: StyleSheet.hairlineWidth,
                              borderRadius: 100,
                              marginHorizontal: 4
                          })}>
                        {
                            menu.map((category, i) => (
                                <Tab.Item title={category.title}
                                          key={category.id}
                                          className='mt-2'
                                          titleStyle={(active) => ({
                                              fontSize: 14,
                                              fontWeight: 'bold',
                                              color: active? colors.linkText : colors.text
                                          })}/>
                            ))
                        }

                    </Tab>
                )}


            </View>

        </View>
    )
}