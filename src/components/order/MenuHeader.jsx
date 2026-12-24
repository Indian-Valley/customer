import { useTheme } from 'src/contexts/ThemeContext'
import { Icon, Tab } from '@rneui/themed'
import { StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Input from '../ui/Input'

export default function MenuHeader({ menu, categorySelected, setCategorySelected, search, searchEntered }) {

    const insets = useSafeAreaInsets()

    const { colors } = useTheme()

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
            <View className="pb-2 px-2">
                <Input icon={<Icon name="search" size={24} color={colors.text}/>}
                       placeholder="Search menu..."
                       onChangeText={val => searchEntered(val)}
                       autoCapitalize='words'
                       autoComplete='off'
                       clearButtonMode="always"/>

                {!search? (
                    <Tab value={getTabValue(categorySelected)}
                                      onChange={(i) => {
                                          // Tab also reports the out-of-range "none selected" value back to us
                                          if (menu[i]) setCategorySelected(menu[i].id)
                                      }}
                                      scrollable
                                      disableIndicator
                                      dense
                                      variant="default"
                                      buttonStyle={(active) => ({
                              backgroundColor: active? colors.link : colors.card,
                              borderColor: colors.link,
                              borderWidth: StyleSheet.hairlineWidth,
                              borderRadius: 16,
                              marginHorizontal: 4,
                          })}>
                        {
                            menu.map((category, i) => (
                                <Tab.Item title={category.title}
                                          key={category.id}

                                          titleStyle={(active) => ({
                                              fontSize: 12,
                                              fontWeight: 'bold',

                                              color: active? colors.linkText : colors.text
                                          })}/>
                            ))
                        }

                    </Tab>
                ) : null}

            </View>

        </View>
    )
}