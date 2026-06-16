import ApiManager from '@/src/apiManager/apiManager'
import AddressAccordion from '@/src/components/address/AddressAccordion'
import AddressForm from '@/src/components/address/AddressForm'
import Header from '@/src/components/Header'
import { useAuth } from '@/src/contexts/AuthContexts'
import { useTheme } from '@/src/contexts/ThemeContext'
import { Divider, Icon } from '@rneui/themed'
import { useEffect, useState } from 'react'
import { ActivityIndicator, Alert, Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

export default function DeliveryAddressScreen() {

    const insets = useSafeAreaInsets()

    const { user, userDataLoading } = useAuth()

    const { colors, textStyle, backgroundStyle } = useTheme()

    const [loading, setLoading] = useState(false)
    const [defaultAddress, setDefaultAddress] = useState(false)

    const [savedAddresses, setSavedAddresses] = useState([])
    const [showAddAddressModal, setShowAddAddressModal] = useState(false)

    const onCloseModal = () => {
        Alert.alert('Discard Changes', 'Are you sure you want to close without saving any changes?', [
            {
                text: 'Cancel',
                style: 'cancel'
            }, {
                text: 'Discard Changes',
                style: 'destructive',
                onPress: () => setShowAddAddressModal(false)
            }
        ])
    }

    const loadAddresses = async () => {
        setLoading(true)

        const res = await ApiManager.getCustomerAddress(user.customer_id)
        setSavedAddresses(res.data)

        setLoading(false)
    }

    useEffect(() => {
        loadAddresses()
    }, [])

    const onSubmit = () => {

    }

    const saveToDatabase = async (address) => {
        console.log('saving address to database')

        const res = await ApiManager.addCustomerAddress(user.customer_id, address)
        if (res.success) {
            loadAddresses()
        } else {
            console.log('error: ', res.error)
        }
        setLoading(false)
    }

    const addAddress = (address) => {

        setLoading(true)
        setShowAddAddressModal(false)

        console.log(address)

        saveToDatabase(address)
    }

    const updateAddress = (address) => {
        console.log('updating address')
        setLoading(true)
        saveToDatabase(address)
    }

    return (
        <View style={backgroundStyle} className="flex-1">
            <Header hasBack={true} useSafeArea={true} title="Delivery Address"/>

            <ScrollView>

                {userDataLoading || loading? (
                    <View className="flex-1 items-center">
                        <ActivityIndicator className="p-4 m-4"
                                           size="large"/>
                    </View>
                ) : (<>
                    {savedAddresses.length > 0? (<>
                        <View className="flex-row justify-between items-center p-4">
                            <Text style={textStyle} className="text-2xl font-bold text-center">Your Addresses</Text>
                            <TouchableOpacity style={{ backgroundColor: colors.link }}
                                              className="p-1 rounded-full"
                                              onPress={() => setShowAddAddressModal(true)}>
                                <Icon name="add" color={colors.linkText} size={28}/>
                            </TouchableOpacity>
                        </View>
                        <Divider/>

                        <View className="p-4">
                            {
                                savedAddresses.map((address, index) =>
                                    <AddressAccordion key={index}
                                                      address={address}
                                                      refresh={loadAddresses}
                                                      setLoading={setLoading}
                                                      updateAddress={updateAddress}
                                                      defaultAddress={defaultAddress}
                                                      setDefaultAddress={setDefaultAddress}/>
                                )
                            }

                        </View>
                    </>) : (
                         <View className="m-4">
                             <Text style={textStyle} className="text-lg font-extrabold text-center">No Saved Addresses
                                 Found!</Text>
                             <TouchableOpacity style={{ backgroundColor: colors.link }}
                                               className="p-1 m-4 rounded-full flex-row items-center justify-center"
                                               onPress={() => setShowAddAddressModal(true)}>
                                 <Icon name="add" color={colors.linkText} size={28}/>
                                 <Text style={{ color: colors.linkText }} className="m-1 text-lg font-bold text-center">Add
                                     Delivery Address</Text>
                             </TouchableOpacity>
                         </View>
                     )}


                </>)}

            </ScrollView>

            {showAddAddressModal && (
                <View style={{ opacity: 0.6 }} className="w-full h-full bg-black absolute top-0 left-0"/>
            )}

            <Modal visible={showAddAddressModal}
                   animationType="slide"
                   transparent={true}>
                <View className="flex-1">
                    <TouchableOpacity className="z-50 flex-1" onPress={() => { setShowAddAddressModal(false) }}/>

                    <View style={{ paddingBottom: insets.bottom, backgroundColor: colors.background }}
                          className="border rounded-t-3xl border-gray-500">

                        <View className="flex-row justify-between items-center p-4 rounded-t-3xl"
                              style={{ backgroundColor: colors.card }}>
                            <Text style={textStyle} className="text-2xl font-bold text-center">Add an address</Text>
                            <TouchableOpacity style={{ backgroundColor: colors.link }}
                                              className="p-1 rounded-full"
                                              onPress={onCloseModal}>
                                <Icon name="close" color={colors.linkText} size={28}/>
                            </TouchableOpacity>
                        </View>

                        <Divider/>

                        <ScrollView className="h-1/2">
                            <AddressForm saveAddress={addAddress}/>
                        </ScrollView>

                    </View>
                </View>
            </Modal>
        </View>
    )
}