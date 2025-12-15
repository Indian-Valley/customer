import { useTheme } from '@/src/contexts/ThemeContext'
import { Icon, ListItem } from '@rneui/themed'

import { useRouter } from 'expo-router'
import { useColorScheme } from 'nativewind'
import { ScrollView, Text, TouchableOpacity, View } from 'react-native'
import Header from '../../../components/Header'

export default function MoreScreen() {

    const navigation = useRouter()
    const { colors, textStyle, backgroundStyle } = useTheme()

    return (
        <View style={backgroundStyle} className="flex-1">
            <Header title="More" showAccount={true}/>

            <ScrollView showsVerticalScrollIndicator={false}>

                <View className="border-y border-gray-500 mt-4">

                    <ListItem onPress={() => navigation.navigate('/more/account')}
                              bottomDivider
                              Component={TouchableOpacity}
                              containerStyle={{ backgroundColor: colors.card, padding: 16 }}>
                        <Icon name="person" size={30} color={colors.text}/>
                        <ListItem.Content>
                            <ListItem.Title style={textStyle}>Account</ListItem.Title>
                        </ListItem.Content>

                        <ListItem.Chevron color={colors.text}/>
                    </ListItem>

                    <ListItem onPress={() => navigation.push('/more/settings')}
                              bottomDivider
                              Component={TouchableOpacity}
                              containerStyle={{ backgroundColor: colors.card, padding: 16 }}>
                        <Icon name="settings" size={30} color={colors.text}/>
                        <ListItem.Content>
                            <ListItem.Title style={textStyle}>Settings</ListItem.Title>
                        </ListItem.Content>

                        <ListItem.Chevron color={colors.text}/>
                    </ListItem>
                </View>

                <View className="border-y border-gray-500 mt-4">

                    <ListItem onPress={() => navigation.navigate('/more/order-history')}
                              bottomDivider
                              Component={TouchableOpacity}
                              containerStyle={{ backgroundColor: colors.card, padding: 16 }}>
                        <Icon name="history" size={30} color={colors.text}/>
                        <ListItem.Content>
                            <ListItem.Title style={textStyle}>Order History</ListItem.Title>
                        </ListItem.Content>

                        <ListItem.Chevron color={colors.text}/>
                    </ListItem>
                    <ListItem onPress={() => navigation.navigate('/offers')}
                              Component={TouchableOpacity}
                              containerStyle={{ backgroundColor: colors.card, padding: 16 }}>
                        <Icon name="emoji-events" size={30} color={colors.text}/>
                        <ListItem.Content>
                            <ListItem.Title style={textStyle}>Rewards Program</ListItem.Title>
                        </ListItem.Content>

                        <ListItem.Chevron color={colors.text}/>
                    </ListItem>
                </View>

                <View className="border-y border-gray-500 mt-4">

                    <ListItem onPress={() => {}}
                              bottomDivider
                              Component={TouchableOpacity}
                              containerStyle={{ backgroundColor: colors.card, padding: 16 }}>
                        <Icon name="star" size={30} color={colors.text}/>
                        <ListItem.Content>
                            <ListItem.Title style={textStyle}>Rate Us!</ListItem.Title>
                        </ListItem.Content>

                        <ListItem.Chevron color={colors.text}
                                          name="open-in-new"
                                          type="material"/>
                    </ListItem>
                    <ListItem onPress={() => {}}
                              bottomDivider
                              Component={TouchableOpacity}
                              containerStyle={{ backgroundColor: colors.card, padding: 16 }}>
                        <Icon name="rate-review" size={30} color={colors.text}/>
                        <ListItem.Content>
                            <ListItem.Title style={textStyle}>Leave Feedback</ListItem.Title>
                        </ListItem.Content>

                        <ListItem.Chevron color={colors.text}/>
                    </ListItem>
                    <ListItem onPress={() => {}}
                              bottomDivider
                              Component={TouchableOpacity}
                              containerStyle={{ backgroundColor: colors.card, padding: 16 }}>
                        <Icon name="policy" size={30} color={colors.text}/>
                        <ListItem.Content>
                            <ListItem.Title style={textStyle}>Privacy Policy</ListItem.Title>
                        </ListItem.Content>

                        <ListItem.Chevron color={colors.text}
                                          type="material"
                                          name="open-in-new"/>
                    </ListItem>
                    <ListItem onPress={() => {}}
                              Component={TouchableOpacity}
                              containerStyle={{ backgroundColor: colors.card, padding: 16 }}>
                        <Icon name="gavel" size={30} color={colors.text}/>
                        <ListItem.Content>
                            <ListItem.Title style={textStyle}>Terms & Conditions</ListItem.Title>
                        </ListItem.Content>

                        <ListItem.Chevron name="open-in-new"
                                          type="material"
                                          color={colors.text}/>
                    </ListItem>
                </View>
                <Text style={{ color: colors.defaultText }} className="m-1">App Version 0.01</Text>


                <View className="w-full h-32"/>
            </ScrollView>
        </View>
    )
}