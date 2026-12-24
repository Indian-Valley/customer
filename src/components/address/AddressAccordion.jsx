import ApiManager from '@/src/apiManager/apiManager'
import AddressForm from '@/src/components/address/AddressForm'
import { useAuth } from '@/src/contexts/AuthContexts'
import { useTheme } from '@/src/contexts/ThemeContext'
import { Divider, Icon, ListItem } from '@rneui/themed'
import { useState } from 'react'
import { Alert, Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

export default function AddressAccordion({
                                             address,
                                             setLoading,
                                             refresh,
                                             updateAddress,
                                             defaultAddress,
                                             setDefaultAddress
                                         }) {

    const { colors, textStyle } = useTheme()
    const { user } = useAuth()

    const insets = useSafeAreaInsets()

    const [showEditModal, setShowEditModal] = useState(false)
    const [expanded, setExpanded] = useState(false)

    const saveAddress = (address) => {
        console.log('address to save', address)
        updateAddress(address)
        setShowEditModal(false)
    }

    const deleteAddressPressed = () => {
        Alert.alert('Delete Address', 'Are you sure you want to delete this address?', [
            {
                text: 'Cancel',
                style: 'cancel'
            },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: () => {
                    setLoading(true)

                    async function deleteAddress() {
                        const res = await ApiManager.deleteAddress(user.customer_id, address)

                        if (res.success) {
                            refresh()
                        } else {
                            console.log('Error deleting address', address)
                        }
                    }

                    deleteAddress()
                }
            }
        ])
    }
    return (<>
            <View className="my-2 rounded-2xl"
                  style={{ backgroundColor: colors.card }}>
                <ListItem.Accordion containerStyle={{ backgroundColor: 'transparent' }}
                                    isExpanded={expanded}
                                    onPress={() => {
                                        setExpanded(!expanded)
                                    }}
                                    icon={
                                        <Icon name="chevron-down" color={colors.text} type="material-community"/>
                                    }
                                    content={<>
                                        {defaultAddress === address.id? (
                                            <Icon name="check-circle" type="material" color={colors.text} size={30}/>
                                        ) : null}
                                        <ListItem.Content>
                                            <ListItem.Title className="px-2" style={textStyle}>
                                                {(!address.label || address.label === null || address.label === '')?
                                                 `Address #${address.id}` :
                                                 address.label}
                                            </ListItem.Title>
                                        </ListItem.Content>

                                        <ListItem.Content>
                                            <ListItem.Title style={textStyle}>{address.line1}</ListItem.Title>
                                            <ListItem.Subtitle style={{
                                                fontSize: 12,
                                                color: colors.text
                                            }}>{address.line2?
                                                `${address.line2}, ` :
                                                ''}{address.town}, {address.postcode}</ListItem.Subtitle>
                                        </ListItem.Content>
                                    </>}>
                    <Divider inset={true} insetType="middle"/>
                    <View className="p-4 flex-row justify-evenly items-center">
                        <TouchableOpacity style={{ backgroundColor: colors.link }}
                                          className="flex-row justify-center items-center rounded-2xl px-4 py-2"
                                          onPress={() => setShowEditModal(true)}>
                            <Icon name="edit" color={colors.linkText}/>
                            <Text style={{ color: colors.linkText }} className="px-2">Edit</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={{ backgroundColor: colors.danger }}
                                          className="flex-row items-center rounded-2xl px-4 py-2"
                                          onPress={deleteAddressPressed}>
                            <Icon name="delete" color={colors.linkText}/>
                            <Text style={{ color: colors.linkText }} className="px-2">Delete</Text>
                        </TouchableOpacity>
                    </View>

                </ListItem.Accordion>
            </View>

            <Modal visible={showEditModal}
                   animationType="slide"
                   transparent={true}
                   onRequestClose={() => setShowEditModal(false)}>
                <View style={{ opacity: 0.5 }} className="w-full h-full bg-black absolute top-0 left-0"/>

                <View className="w-full h-full flex-col justify-end">

                    <View style={{ paddingBottom: insets.bottom, backgroundColor: colors.background }}
                          className="border rounded-t-3xl border-gray-500">

                        <View className="flex-row justify-between items-center p-4 rounded-t-3xl"
                              style={{ backgroundColor: colors.card }}>
                            <Text style={textStyle} className="text-2xl font-bold text-center">Edit address</Text>
                            <TouchableOpacity style={{ backgroundColor: colors.link }}
                                              className="p-1 rounded-full"
                                              onPress={() => setShowEditModal(false)}>
                                <Icon name="close" color={colors.linkText} size={28}/>
                            </TouchableOpacity>
                        </View>

                        <Divider/>

                        <ScrollView className="h-1/2">
                            <AddressForm address={address} saveAddress={saveAddress}/>
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </>
    )
}