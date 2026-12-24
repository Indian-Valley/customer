import ApiManager from 'src/apiManager/apiManager'
import AddressForm from 'src/components/address/AddressForm'
import { useAuth } from 'src/contexts/AuthContexts'
import { useTheme } from 'src/contexts/ThemeContext'
import * as OrderDetails from 'src/slices/orderDetailsSlice'

import { Divider, Icon } from '@rneui/themed'
import React, { useEffect, useState } from 'react'
import { ActivityIndicator, Alert, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useDispatch, useSelector } from 'react-redux'


export default function CheckoutDetailsForm({ addresses, loadAddresses, loading, setLoading }) {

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

    const setDeliveryNotes = (address_id) => {
        const address = addresses.filter(address => address.id === address_id)[0]
        const notes = address?.delivery_notes
        dispatch(OrderDetails.setDeliveryNotes(notes))
    }

    const setDeliveryPressed = () => {
        if (addresses.length > 0) {
            dispatch(OrderDetails.setOrderType('Delivery'))
            setDeliveryNotes(deliveryAddress)
        } else {
            setShowAddAddressModal(true)
        }
    }

    const saveToDatabase = async (address) => {
        console.log('saving address to database')

        const res = await ApiManager.addCustomerAddress(user.customer_id, address)
        if (res.success) {
            loadAddresses()
        } else {
            console.log('error: ', res.error)
            Alert.alert('An error occurred', res.error)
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
                setDeliveryNotes(user.default_address)
            } else if (addresses.length > 0) {
                dispatch(OrderDetails.setDeliveryAddress(addresses[0].id))
                setDeliveryNotes(addresses[0].id)
            }
        }
    }, [])

    return (<>
        <View className="p-2 gap-3">

            <TouchableOpacity style={[
                styles.orderTypeCard, {
                    backgroundColor: colors.card,
                    borderColor: orderType === 'Delivery'? colors.link + '33' : colors.border + '88'
                }
            ]}
                              onPress={setDeliveryPressed}
                              activeOpacity={0.8} className="">

                <View className="flex-col w-full">

                    <View className="flex-row items-center justify-between gap-3">
                        <View
                            style={[
                                styles.paymentIconBg,
                                { backgroundColor: orderType === 'Delivery'? colors.link + '15' : colors.border + '15' }
                            ]}>
                            <Icon name="moped" type="material" size={24}
                                  color={orderType === 'Delivery'? colors.link : colors.text}/>
                        </View>
                        <View className="flex-1">
                            <Text style={[textStyle, styles.paymentMethodTitle]}>Delivery</Text>
                            <Text style={[textStyle, styles.paymentMethodSub]}>Have your order delivered straight to
                                your door!</Text>
                        </View>
                        <Icon name={orderType === 'Delivery'? 'check-circle' : 'radio-button-unchecked'} type="material"
                              color={orderType === 'Delivery'? colors.link : colors.border + '66'} size={24}/>

                    </View>
                    {addresses.length === 0 && (
                        <View style={{ backgroundColor: colors.help + '15' }}
                              className="flex-row rounded-xl p-2 m-2 items-center justify-center">
                            <Icon name="warning" type="material" color={colors.help}/>
                            <Text style={textStyle} className="m-2">No saved addresses! Click to add!</Text>
                        </View>
                    )}
                    {orderType === 'Delivery' && loading? (
                        <ActivityIndicator size="large"/>
                    ) : (
                         <ScrollView horizontal className="pt-4 pb-2">
                             {addresses.map((address, index) =>
                                 <TouchableOpacity key={address.id}
                                                   onPress={() => {
                                                       dispatch(OrderDetails.setDeliveryAddress(address.id))
                                                       dispatch(OrderDetails.setOrderType('Delivery'))
                                                       setDeliveryNotes(address.id)
                                                   }}
                                                   style={{
                                                       backgroundColor: colors.card,
                                                       borderColor: deliveryAddress === address.id?
                                                                    colors.link :
                                                                    colors.text
                                                   }}
                                                   className="p-2 mx-2 rounded-md border-2">

                                     <Text className="font-bold" style={textStyle}>
                                         {(address.label === undefined || address.label === null || address.label === '')?
                                          `Address #${address.id}` :
                                          address.label}
                                     </Text>
                                     <Text className="text-xs"
                                           style={textStyle}>{`${address.line1}, ${address.line2}`.substring(0, 10)}...
                                     </Text>

                                 </TouchableOpacity>
                             )}
                             <TouchableOpacity onPress={() => setShowAddAddressModal(true)}
                                               style={{
                                                   backgroundColor: colors.card,
                                                   borderColor: colors.text
                                               }}
                                               className="p-2 mx-2 border-2 rounded-md flex-row items-center justify-center">
                                 <Icon name="add" type="material" color={colors.link}/>
                                 <Text className="font-bold" style={{ color: colors.link }}>New
                                     Address</Text>
                             </TouchableOpacity>

                         </ScrollView>
                     )}

                </View>

            </TouchableOpacity>

            <TouchableOpacity style={[
                styles.orderTypeCard, {
                    backgroundColor: colors.card,
                    borderColor: orderType === 'Collection'? colors.link + '33' : colors.border + '88'
                }
            ]}
                              onPress={() => dispatch(OrderDetails.setOrderType('Collection'))}
                              activeOpacity={0.8}>

                <View className="flex-row items-center gap-3">
                    <View
                        style={[
                            styles.paymentIconBg,
                            { backgroundColor: orderType === 'Collection'? colors.link + '15' : colors.border + '15' }
                        ]}>
                        <Icon name="food-takeout-box" type="material-community" size={24}
                              color={orderType === 'Collection'? colors.link : colors.text}/>
                    </View>
                    <View>
                        <Text style={[textStyle, styles.paymentMethodTitle]}>Collection</Text>
                        <Text style={[textStyle, styles.paymentMethodSub]}>Pick your order up from us</Text>
                    </View>
                </View>
                <Icon name={orderType === 'Collection'? 'check-circle' : 'radio-button-unchecked'} type="material"
                      color={orderType === 'Collection'? colors.link : colors.border + '66'} size={24}/>
            </TouchableOpacity>
        </View>

        {/* ── Modals ── */}
        {showAddAddressModal && (
            <View style={{ opacity: 0.6 }} className="w-full h-full bg-black absolute z-50 top-0 left-0"/>
        )}

        <Modal visible={showAddAddressModal}
               animationType="slide"
               transparent={true}
               onRequestClose={() => setShowAddAddressModal(false)}>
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
    </>)
}

const styles = StyleSheet.create({
    card: {
        marginHorizontal: 16,
        marginTop: 16,
        borderRadius: 20,
        overflow: 'hidden'
    },
    requiredBadge: {
        backgroundColor: '#dc2626',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6
    },
    requiredText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold'
    },

    // Points styles
    pointsLabel: {
        fontSize: 14,
        fontWeight: '500'
    },
    earnBadge: {
        backgroundColor: '#e5a93b22',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#e5a93b'
    },
    earnBadgeText: {
        color: '#e5a93b',
        fontWeight: 'bold',
        fontSize: 13
    },
    balanceText: {
        fontSize: 16,
        fontWeight: 'bold'
    },
    redeemTitle: {
        fontSize: 15,
        fontWeight: 'bold',
        marginBottom: 4
    },
    pointsHelper: {
        fontSize: 13,
        opacity: 0.6,
        marginTop: 2
    },
    redeemCountText: {
        fontSize: 15,
        fontWeight: '600'
    },
    redeemSaveText: {
        color: '#e5a93b',
        fontWeight: 'bold',
        fontSize: 13,
        marginTop: 2
    },
    stepperBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justify: 'center'
    },
    stepperValue: {
        fontSize: 18,
        fontWeight: 'bold',
        minWidth: 24,
        textAlign: 'center'
    },

    // Order items
    qtyBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8
    },
    qtyText: {
        fontWeight: 'bold',
        fontSize: 13
    },
    dishName: {
        flex: 1,
        fontSize: 15,
        fontWeight: '600'
    },
    dishPrice: {
        fontSize: 14,
        fontWeight: '600'
    },
    removeBtn: {
        padding: 6,
        borderRadius: 12
    },

    // Summary
    summaryLabel: {
        fontSize: 14,
        opacity: 0.8
    },
    summaryValue: {
        fontSize: 15,
        fontWeight: '600'
    },
    totalTitle: {
        fontSize: 18,
        fontWeight: 'bold'
    },
    totalAmount: {
        fontSize: 22,
        fontWeight: '900'
    },

    // Order notes
    notesInput: {
        borderWidth: 1,
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingTop: 12,
        paddingBottom: 12,
        fontSize: 14,
        minHeight: 80,
        lineHeight: 20
    },
    notesCharCount: {
        fontSize: 11,
        textAlign: 'right',
        marginTop: 6,
        opacity: 0.5
    },

    // Scroll Indicator
    scrollIndicatorContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'box-none',
        paddingVertical: 12
    },
    scrollIndicatorPill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 24,
        borderWidth: 1
    },
    scrollIndicatorText: {
        fontSize: 14,
        fontWeight: '700'
    },

    // Modal styling
    modalContainer: {
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        borderWidth: 1,
        borderColor: 'rgba(150, 150, 150, 0.2)',
        overflow: 'hidden'
    },
    modalDragHandleContainer: {
        alignItems: 'center',
        paddingTop: 12,
        paddingBottom: 4
    },
    modalDragHandle: {
        width: 40,
        height: 4,
        borderRadius: 2
    },
    modalCloseBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center'
    },
    pickerWrapper: {
        borderRadius: 16,
        borderWidth: 1,
        overflow: 'hidden'
    },
    orderTypeCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        borderRadius: 20,
        borderWidth: 1
    },
    paymentIconBg: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center'
    },
    paymentMethodTitle: {
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 2
    },
    paymentMethodSub: {
        fontSize: 13,
        opacity: 0.6
    }
})