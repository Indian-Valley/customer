import { useAuth } from '@/src/contexts/AuthContexts'
import { useTheme } from '@/src/contexts/ThemeContext'
import * as OrderDetails from '@/src/slices/orderDetailsSlice'

import { Divider, Icon, ListItem } from '@rneui/themed'
import React, { useEffect, useState } from 'react'
import { Alert, Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useDispatch, useSelector } from 'react-redux'
import AddressForm from '@/src/components/address/AddressForm'


export default function CheckoutDetailsForm({ addresses, setLoading }) {

    const { colors, textStyle } = useTheme()

    const orderType = useSelector(OrderDetails.selectOrderType)
    const deliveryAddress = useSelector(OrderDetails.selectDeliveryAddress)
    const dispatch = useDispatch()

    const insets = useSafeAreaInsets()

    const { user } = useAuth()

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

    useEffect(() => {
        if (deliveryAddress === '') {
            if (user.default_address !== null) {
                dispatch(OrderDetails.setDeliveryAddress(user.default_address))
            } else if (addresses.length > 0) {
                    dispatch(OrderDetails.setDeliveryAddress(addresses[0].id))
            }
        }
    })

    return (<>
        <View className="my-4 border-y-2 border-gray-400">
            <ListItem bottomDivider
                      Component={TouchableOpacity}
                      containerStyle={{ backgroundColor: colors.card }}
                      onPressIn={() => {
                          if (addresses.length === 0) {
                              setShowAddAddressModal(true)
                          } else {
                              dispatch(OrderDetails.setOrderType('Delivery'))
                          }
                      }}>
                <View className="flex-col w-full">
                    <View className="flex-row justify-between items-center">
                        <ListItem.Content>
                            <ListItem.Title style={textStyle} className="text-lg font-bold p-2">
                                Delivery
                            </ListItem.Title>
                        </ListItem.Content>

                        <ListItem.Content right>
                            {orderType === 'Delivery'?
                                <Icon name="check-circle-outline" type="material" color={colors.link} size={20}/> :
                                <Icon name="radio-button-unchecked" type="material" color={colors.link} size={20}/>
                            }
                        </ListItem.Content>
                    </View>

                    <Divider inset={true} insetType="middle"/>

                    {addresses.length > 0? (
                        <ScrollView horizontal className="pt-4 pb-2">
                            {addresses.map((address, index) =>
                                <TouchableOpacity key={index}
                                                  onPress={() => {
                                                      if (orderType !== 'Delivery') {
                                                          dispatch(OrderDetails.setOrderType('Delivery'))
                                                      }
                                                      dispatch(OrderDetails.setDeliveryAddress(address.id))
                                                  }}
                                                  style={{ backgroundColor: colors.card, borderColor: deliveryAddress === address.id? colors.link : colors.text}}
                                                  className={'p-2 mx-2 rounded-md border-2'}>

                                    <Text className="font-bold" style={textStyle}>
                                        {(address.label === undefined || address.label === null || address.label === '')? `Address #${address.id}` : address.label}
                                    </Text>
                                    <Text className="text-xs"
                                          style={textStyle}>{`${address.line1}, ${address.line2}`.substring(0, 10)}...
                                    </Text>

                                </TouchableOpacity>
                            )}
                            <TouchableOpacity onPress={() => setShowAddAddressModal(true)}
                                              style={{ backgroundColor: colors.card, borderColor: colors.text }}
                                              className='p-2 mx-2 border-2 rounded-md flex-row items-center justify-center'>
                                <Icon name="add" type='material' color={colors.link}/>
                                <Text className="font-bold" style={{ color: colors.link }}>New Address</Text>
                            </TouchableOpacity>

                        </ScrollView>
                    ) : (
                        <View className="m-4">
                            <Text style={textStyle} className="text-lg font-extrabold text-center">
                                No Saved Addresses Found!
                            </Text>
                        </View>
                    )}
                </View>
            </ListItem>

            <ListItem containerStyle={{ backgroundColor: colors.card }}
                      Component={TouchableOpacity}
                      onPressIn={() => {
                          dispatch(OrderDetails.setOrderType('Collection'))
                      }}>
                <ListItem.Content>
                    <ListItem.Title style={textStyle} className="text-lg font-bold p-2">
                        Collection
                    </ListItem.Title>
                </ListItem.Content>
                {orderType === 'Collection'?
                    <Icon name="check-circle-outline" type="material" color={colors.link} size={20}/> :
                    <Icon name="radio-button-unchecked" type="material" color={colors.link} size={20}/>
                }
            </ListItem>
        </View>


    <Modal visible={showAddAddressModal}
           animationType="slide"
           transparent={true}>
        <View style={{ opacity: 0.5 }} className="w-full h-full bg-black absolute top-0 left-0"/>

        <View className="w-full h-full flex-col justify-end">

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
    </>)
}