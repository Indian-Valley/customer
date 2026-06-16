import LoadingButton from '@/src/components/LoadingButton'
import { useTheme } from '@/src/contexts/ThemeContext'

import { ListItem } from '@rneui/themed'
import { useState } from 'react'
import { Alert, KeyboardAvoidingView, TouchableOpacity, View } from 'react-native'


export default function AddressForm({ address, saveAddress }) {

    const { colors, textStyle } = useTheme()

    const [line1Val, setLine1Val] = useState(address?.line1 || '')
    const [line2Val, setLine2Val] = useState(address?.line2 || '')
    const [townVal, setTownVal] = useState(address?.town || '')
    const [postcodeVal, setPostcodeVal] = useState(address?.postcode || '')
    const [deliveryNotes, setDeliveryNotes] = useState(address?.deliveryNotes || '')
    const [isDefault, setIsDefault] = useState(address?.isDefault || false)
    const [label, setLabel] = useState(address?.label || '')

    const onPress = () => {

        setLine1Val(line1Val.trim())
        setLine2Val(line2Val.trim())
        setTownVal(townVal.trim())
        setPostcodeVal(postcodeVal.trim())
        setDeliveryNotes(deliveryNotes.trim())
        setLabel(label.replace(/\s+/g, ' ').trim().replace(/^[A-Za-z]/g, ''))

        if (line1Val === '' || label === '' || townVal === '' || postcodeVal === '') {
            Alert.alert('Couldn\'t Add Address', 'Please fill in all the required fields.')
            return
        }

        saveAddress({
            label,
            line1: line1Val,
            line2: line2Val,
            town: townVal,
            postcode: postcodeVal,
            delivery_notes: deliveryNotes,
            is_default: isDefault
        })
    }
    return (
        <KeyboardAvoidingView behavior='padding'>
            <View style={{ backgroundColor: colors.card }}
                  className="mt-4 border-y border-gray-500">

                <ListItem bottomDivider
                          containerStyle={{ backgroundColor: colors.card }}>
                    <ListItem.Content>
                        <ListItem.Title style={textStyle}>Label*</ListItem.Title>
                        <ListItem.Subtitle classname="text-xs" style={textStyle}>Set a label to easily identify an
                            address.</ListItem.Subtitle>
                    </ListItem.Content>
                    <ListItem.Input placeholder="Home, Work, etc."
                                    autocomplete="off"
                                    autoCapitalize="words"
                                    value={label}
                                    onChangeText={(text) => {
                                        setLabel(text)
                                    }}
                                    style={textStyle}/>
                </ListItem>

                <ListItem onPress={() => setIsDefault(!isDefault)}
                          Component={TouchableOpacity}
                          containerStyle={{ backgroundColor: colors.card }}>
                    <ListItem.Content>
                        <ListItem.Title style={textStyle}>Set as default?</ListItem.Title>
                    </ListItem.Content>
                    <ListItem.CheckBox checked={isDefault}
                                       onPress={() => setIsDefault(!isDefault)}
                                       iconType="material-community"
                                       checkedIcon="checkbox-marked"
                                       uncheckedIcon="checkbox-blank-outline"
                                       checkedColor={colors.link}
                                       containerStyle={{ backgroundColor: colors.card }}/>
                </ListItem>
            </View>

            <View style={{ backgroundColor: colors.card }}
                  className="mt-4 border-y border-gray-500">

                <ListItem containerStyle={{ backgroundColor: colors.card }}
                          bottomDivider>
                    <ListItem.Content>
                        <ListItem.Title style={textStyle}>Address Line 1*</ListItem.Title>
                    </ListItem.Content>
                    <ListItem.Input placeholder="*Address Line 1"
                                    autocomplete="address-line1"
                                    value={line1Val}
                                    onChangeText={(text) => {
                                        setLine1Val(text)
                                    }}
                                    style={textStyle}/>
                </ListItem>
                <ListItem bottomDivider
                          containerStyle={{ backgroundColor: colors.card }}>
                    <ListItem.Content>
                        <ListItem.Title style={textStyle}>Address Line 2</ListItem.Title>
                    </ListItem.Content>

                    <ListItem.Input placeholder="Address Line 2"
                                    autocomplete="address-line2"
                                    value={line2Val}
                                    onChangeText={(text) => {
                                        setLine2Val(text)
                                    }}
                                    style={textStyle}/>

                </ListItem>

                <ListItem bottomDivider
                          containerStyle={{ backgroundColor: colors.card, padding: 12 }}>
                    <ListItem.Content>
                        <ListItem.Title style={textStyle}>Town*</ListItem.Title>
                    </ListItem.Content>
                    <ListItem.Input placeholder="Town"
                                    autocomplete="postal-address-region"
                                    value={townVal}
                                    onChangeText={(text) => {
                                        setTownVal(text)
                                    }}
                                    style={textStyle}/>
                </ListItem>

                <ListItem containerStyle={{ backgroundColor: colors.card }}>
                    <ListItem.Content>
                        <ListItem.Title style={textStyle}>Postcode*</ListItem.Title>
                    </ListItem.Content>
                    <ListItem.Input placeholder="Postcode"
                                    autocomplete="postal-code"
                                    value={postcodeVal}
                                    onChangeText={(text) => {
                                        setPostcodeVal(text)
                                    }}
                                    style={textStyle}/>
                </ListItem>
            </View>
            <View className="border-y border-gray-500 mt-4">
                <ListItem containerStyle={{ backgroundColor: colors.card }}>
                    <ListItem.Content>
                        <ListItem.Title style={textStyle}>Delivery Directions</ListItem.Title>
                    </ListItem.Content>
                    <ListItem.Input placeholder="Doorbell broken, path obscured by bushes, etc."
                                    value={deliveryNotes}
                                    onChangeText={(text) => {
                                        setDeliveryNotes(text)
                                    }}
                                    multiline={true}
                                    style={textStyle}/>
                </ListItem>
            </View>

            <View className="p-4">

                <LoadingButton buttonStyle="m-4"
                               text="Save"
                               onPress={onPress}
                               loading={false}
                               active={true}/>

            </View>
        </KeyboardAvoidingView>
    )
}