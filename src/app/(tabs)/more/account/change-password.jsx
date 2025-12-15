import { useTheme } from '@/src/contexts/ThemeContext'
import { ListItem } from '@rneui/themed'
import { useRouter } from 'expo-router'
import React, { useEffect, useRef, useState } from 'react'
import { ActivityIndicator, ScrollView, View } from 'react-native'
import Header from '../../../../components/Header'
import { useAuth } from '../../../../contexts/AuthContexts'

export default function ChangePasswordScreen() {

    const navigation = useRouter()
    const { user, userDataLoading } = useAuth()

    const { colors, textStyle, backgroundStyle } = useTheme()

    const [loading, setLoading] = useState(false)

    const passwordRef = useRef('')

    const newPasswordRef = useRef('')
    const newPasswordCheckRef = useRef('')

    useEffect(() => {

    }, [userDataLoading])

    const onSubmit = () => {

    }

    return (
        <View style={backgroundStyle} className="flex-1">
            <Header title="Change Password" hasBack={true} useSafeArea={false} padding={4}/>

            <ScrollView showsVerticalScrollIndicator={false}>

                {userDataLoading? (
                    <View className={'flex-row justify-center bottom-2 rounded-3xl mx-auto py-4'}>
                        <ActivityIndicator className="m-4"
                                           size="large"/>
                    </View>
                ) : (<>

                    <View className="my-4 border-y-2 border-gray-400">
                        <ListItem onPress={() => {}}
                                  bottomDivider
                                  containerStyle={{ backgroundColor: colors.card }}>
                            <ListItem.Content>
                                <ListItem.Title style={textStyle}>New</ListItem.Title>
                            </ListItem.Content>

                            <ListItem.Input placeholder="Enter New Password..."
                                            secureTextEntry={true}
                                            style={textStyle}/>

                        </ListItem>
                    </View>

                    <View className="my-4 border-y-2 border-gray-400">
                        <ListItem onPress={() => {}}
                                  bottomDivider
                                  containerStyle={{ backgroundColor: colors.background }}>
                            <ListItem.Content>
                                <ListItem.Title style={textStyle}>New</ListItem.Title>
                            </ListItem.Content>

                            <ListItem.Input placeholder="Enter New Password..."
                                            secureTextEntry={true}
                                            style={textStyle}/>

                        </ListItem>
                        <ListItem onPress={() => {}}
                                  bottomDivider
                                  containerStyle={{ backgroundColor: colors.background }}>
                            <ListItem.Content>
                                <ListItem.Title style={textStyle}>Confirm New Password</ListItem.Title>
                            </ListItem.Content>
                            <ListItem.Input placeholder="Re-enter New Password..."
                                            style={textStyle}/>
                        </ListItem>
                    </View>

                </>)}

            </ScrollView>

        </View>
    )
}