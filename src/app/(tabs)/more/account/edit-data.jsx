import ApiManager from '@/src/apiManager/apiManager'
import Header from '@/src/components/Header'
import { useAuth } from '@/src/contexts/AuthContexts'
import { useTheme } from '@/src/contexts/ThemeContext'
import { ListItem } from '@rneui/themed'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { ActivityIndicator, Alert, ScrollView, TouchableOpacity, View } from 'react-native'

export default function EditDataScreen() {

    const navigation = useRouter()
    const { user, userDataLoading, updateUserData } = useAuth()

    const { colors, textStyle, backgroundStyle } = useTheme()

    const [loading, setLoading] = useState(false)

    const [firstNameVal, setFirstNameVal] = useState(user.first_names)
    const [lastNameVal, setLastNameVal] = useState(user.last_name)
    const [emailVal, setEmailVal] = useState(user.email)
    const [phoneVal, setPhoneVal] = useState(user.tel)

    const [changedFirstName, setChangedFirstName] = useState(false)
    const [changedLastName, setChangedLastName] = useState(false)
    const [changedEmail, setChangedEmail] = useState(false)
    const [changedPhone, setChangedPhone] = useState(false)

    const onSubmit = () => {
        setLoading(true)
        let error = false

        if (changedFirstName) {
            const fn = firstNameVal.trim().replaceAll(/[^a-zA-Z.\-\s]/g, '')
            setFirstNameVal(fn)
            if (fn.length === 0) {
                error = true
                Alert.alert('Error', 'Please enter a valid first name')
            }
        }
        if (changedLastName) {
            const ln = lastNameVal.trim().replaceAll(/[^a-zA-Z.\-\s]/g, '')
            setLastNameVal(ln)
            if (ln.length === 0) {
                error = true
                Alert.alert('Error', 'Please enter a valid last name')
            }
        }
        if (changedPhone) {
            const pn = phoneVal.trim().replaceAll(/[^0-9\+]/g, '')
            setPhoneVal(pn)
            if (pn.length === 0) {
                error = true
                Alert.alert('Error', 'Please enter a valid phone number')
            }
        }

        if (error) {return}

        const submitData = async () => {

            const res = await ApiManager.updateCustomerDetails(user.customer_id, {
                first_name: firstNameVal,
                last_name: lastNameVal,
                tel: phoneVal
            })

            if (res) {
                if (res.success) {
                    updateUserData(res.data)
                }
                setLoading(false)
                navigation.back()
            } else {
                setLoading(false)
                Alert.alert('Error', 'Failed to update details. Please try again later.')
            }
        }
        submitData()
    }
    const onDiscard = () => {
        setChangedFirstName(false)
        setChangedLastName(false)
        setChangedEmail(false)
        setChangedPhone(false)

        setFirstNameVal(user.first_names)
        setLastNameVal(user.last_name)
        setEmailVal(user.email)
        setPhoneVal(user.tel)

        navigation.back()
    }

    const backPress = (e) => {
        if (loading || userDataLoading) {
            return
        }
        if (changedFirstName || changedLastName || changedEmail || changedPhone) {
            Alert.alert('Confirm', 'Do you want to save your changes?', [
                {
                    text: 'Save Changes',
                    onPress: onSubmit,
                    style: 'default'
                }, {
                    text: 'Discard Changes',
                    onPress: onDiscard,
                    style: 'destructive'
                }
            ])
        } else {
            navigation.back()
        }
    }

    return (
        <View style={backgroundStyle} className="flex-1">
            <Header
                hasBack={true}
                backPress={backPress}
                useSafeArea={false} title="Your Details"/>

            {userDataLoading || loading? (
                <ActivityIndicator className="m-4" size="large"/>
            ) : (
                <ScrollView>

                    {userDataLoading? (
                        <View className={'flex-row justify-center bottom-2 rounded-3xl mx-auto py-4'}>
                            <ActivityIndicator className="m-4"
                                               size="large"/>
                        </View>
                    ) : (<>
                        <View className="border-y border-gray-500 mt-4">

                            <ListItem onPress={() => {}}
                                      bottomDivider
                                      Component={TouchableOpacity}
                                      containerStyle={{ backgroundColor: colors.card }}>
                                <ListItem.Content>
                                    <ListItem.Title style={textStyle}>Forename</ListItem.Title>
                                </ListItem.Content>
                                <ListItem.Input placeholder="Enter Forename..."
                                                value={firstNameVal}
                                                onChangeText={(text) => {
                                                    setChangedFirstName(true)
                                                    setFirstNameVal(text)
                                                }}
                                                style={textStyle}/>
                            </ListItem>
                            <ListItem onPress={() => {}}
                                      Component={TouchableOpacity}
                                      containerStyle={{ backgroundColor: colors.card }}>
                                <ListItem.Content>
                                    <ListItem.Title style={textStyle}>Surname</ListItem.Title>
                                </ListItem.Content>

                                <ListItem.Input placeholder="Enter Surname..."
                                                value={lastNameVal}
                                                onChangeText={(text) => {
                                                    setChangedLastName(true)
                                                    setLastNameVal(text)
                                                }}
                                                style={textStyle}/>

                            </ListItem>

                        </View>
                        <View className="border-y border-gray-500 mt-4">

                            <ListItem onPress={() => {}}
                                      Component={TouchableOpacity}
                                      containerStyle={{ backgroundColor: colors.card, padding: 12 }}>
                                <ListItem.Content>
                                    <ListItem.Title style={textStyle}>Contact Number</ListItem.Title>
                                </ListItem.Content>
                                <ListItem.Input placeholder="Enter Mobile..."
                                                value={phoneVal}
                                                onChangeText={(text) => {
                                                    setChangedPhone(true)
                                                    setPhoneVal(text)
                                                }}
                                                keyboardType="phone-pad"
                                                maxLength={20}
                                                style={textStyle}/>
                            </ListItem>
                        </View>
                        <View className="border-y border-gray-500 mt-4">

                            <ListItem onPress={() => {}}
                                      Component={TouchableOpacity}
                                      containerStyle={{ backgroundColor: colors.card }}>
                                <ListItem.Content>
                                    <ListItem.Title style={textStyle}>Email</ListItem.Title>
                                </ListItem.Content>
                                <ListItem.Input placeholder="Enter Email..."
                                                value={emailVal}
                                                onChangeText={(text) => {
                                                    setEmailVal(text)
                                                    setChangedEmail(true)
                                                }}
                                                style={textStyle}/>
                            </ListItem>
                        </View>
                    </>)}

                </ScrollView>
            )}


        </View>
    )
}