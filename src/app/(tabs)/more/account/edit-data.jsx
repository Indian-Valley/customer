import ApiManager from '@/src/apiManager/apiManager'
import { useAuth } from '@/src/contexts/AuthContexts'
import { useTheme } from '@/src/contexts/ThemeContext'
import { Divider, ListItem } from '@rneui/themed'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { ActivityIndicator, Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native'
import Header from '../../../../components/ui/Header/Header'

function InputRow({ name, val, onValChange, textStyle, colors, inputProps }) {
    return (
        <View className="flex-row w-full p-4 items-start">
            <Text style={textStyle} className="pr-4">{name}</Text>
            <TextInput placeholder={`Enter ${name}...`}
                       value={val}
                       placeholderTextColor={colors.defaultText}
                       onChangeText={onValChange}
                       style={textStyle}
                       {...inputProps}/>
        </View>)
}

export default function EditDataScreen() {

    const navigation = useRouter()
    const { user, userDataLoading, updateUserData } = useAuth()

    const { colors, textStyle, backgroundStyle, boxShadowStyle } = useTheme()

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
                first_names: firstNameVal,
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
            <Header hasBack={true}
                    backPress={backPress}
                    useSafeArea={true} title="Your Details"/>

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
                         <View className="mt-4">

                             <View className="mx-4 mt-4 p-2 rounded-3xl"
                                   style={[{ backgroundColor: colors.card }, boxShadowStyle]}>
                                 <InputRow name="First Name"
                                           val={firstNameVal}
                                           textStyle={textStyle}
                                           colors={colors}
                                           onValChange={(text) => {
                                               setChangedFirstName(true)
                                               setFirstNameVal(text)
                                           }}/>
                                 <Divider inset={true} insetType="left"/>
                                 <InputRow name="Last Name"
                                           val={lastNameVal}
                                           textStyle={textStyle}
                                           colors={colors}
                                           onValChange={(text) => {
                                               setChangedLastName(true)
                                               setLastNameVal(text)
                                           }}/>
                             </View>

                             <View className="mx-4 mt-4 p-2 rounded-3xl"
                                   style={[{ backgroundColor: colors.card }, boxShadowStyle]}>
                                 <InputRow name="Contact Number"
                                           val={phoneVal}
                                           textStyle={textStyle}
                                           colors={colors}
                                           inputProps={{ keyboardType: 'phone-pad' }}
                                           onValChange={(text) => {
                                               setChangedPhone(true)
                                               setPhoneVal(text)
                                           }}/>
                             </View>

                             <View className="mx-4 mt-4 p-2 rounded-3xl"
                                   style={[{ backgroundColor: colors.card }, boxShadowStyle]}>
                                 <InputRow name="Email"
                                           val={emailVal}
                                           textStyle={textStyle}
                                           colors={colors}
                                           inputProps={{ readOnly: true, style: {color: colors.text+'77'} }}
                                           onValChange={(text) => {
                                               setChangedEmail(true)
                                               setEmailVal(text)
                                           }}/>
                             </View>

                         </View>
                     </>)}

                 </ScrollView>
             )}


        </View>
    )
}