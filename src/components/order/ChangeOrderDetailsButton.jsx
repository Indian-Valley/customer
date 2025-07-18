import React, {useState} from "react";
import {Modal, ScrollView, TouchableOpacity, View, Image, Text} from "react-native";
import Header from "../Header";
import {useRouter} from "expo-router";
import {useTheme} from "@react-navigation/native";
import {useDispatch, useSelector} from "react-redux";
import {numCartItems, selectCartItems, selectCartTotal} from "../../slices/cartSlice";
import {selectIsASAP, selectOrderType, selectSelectedTime} from "../../slices/orderDetailsSlice";
import {Icon} from "@rneui/themed";
import LoadingButton from "../LoadingButton";
import { setOrderType } from "../../slices/orderDetailsSlice";
import {useSafeAreaInsets} from "react-native-safe-area-context";


export default function ChangeOrderDetailsButton() {

    const { colors , textStyle, shadowStyle} = useTheme()
    const navigation =  useRouter();

    const totalCartItems = useSelector(numCartItems)
    const cartItems = useSelector(selectCartItems)
    const cartTotal = useSelector(selectCartTotal)

    const orderType = useSelector(selectOrderType)
    const selectedTime = useSelector(selectSelectedTime)
    const isASAP = useSelector(selectIsASAP)
    const dispatch = useDispatch();

    const insets = useSafeAreaInsets()

    const [stateSelected, setStateSelected] = React.useState(0);
    const orderTypes = ['NOT SELECTED', 'Booking', 'Collection', 'Delivery']

    const [showOrderDetailsForm, setShowOrderDetailsForm] = useState(false);

    return (
        <View>
            <TouchableOpacity onPress={() => setShowOrderDetailsForm(true)}
                              style={{backgroundColor: colors.link}}
                              className='flex-row items-center py-2 px-4 mr-2 rounded-3xl'>
                <Icon name='edit' size={20} color={colors.linkText}/>
                <Text style={{color:colors.linkText}} className='pl-2 font-bold'>Change Details</Text>
            </TouchableOpacity>
            <Modal className='w-full h-screen'
                   animationType="slide"
                   presentationStyle='pageSheet'
                   backdropColor={colors.background}
                   visible={showOrderDetailsForm}
                   onRequestClose={() => {
                       setShowOrderDetailsForm(!showOrderDetailsForm);
                   }}>
                <View style={{backgroundColor: colors.background}} className='flex-1'>

                    <Header title='Order Details' hasBack={true} useSafeArea={false} backPress={() => setShowOrderDetailsForm(false)}/>

                    <TouchableOpacity onPress={() => setStateSelected(1)}
                                      style={[
                                          shadowStyle,
                                          {
                                              backgroundColor: colors.card,
                                              borderColor: stateSelected === 1?  colors.link : colors.text,
                                              shadowColor: stateSelected === 1? colors.link: colors.text,
                                          }
                                      ]}
                                      className='my-2 h-40 flex-row border-y-4'>
                        <View className='p-4 pr-0 w-1/2'>
                            <Text style={textStyle} className='font-extrabold text-2xl'>Our Place?</Text>
                            <Text style={textStyle} className='p-2'>Book a table to dine in</Text>
                        </View>
                        <View className='w-1/2 p-2'>
                            <Image source={require('@/assets/images/dinner.png')}
                                   resizeMode='contain'
                                   style={{width: undefined, height: undefined, flex: 1}} />
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => setStateSelected(2)}
                                      style={[
                                          shadowStyle,
                                          {
                                              backgroundColor: colors.card,
                                              borderColor: stateSelected === 2?  colors.link : colors.text,
                                              shadowColor: stateSelected === 2? colors.link: colors.text,
                                          }
                                      ]}
                                      className='my-2 h-40 flex-row border-y-4'>
                        <View className='w-1/2 p-4'>
                            <Image source={require('@/assets/images/takeaway.png')}
                                   resizeMode='contain'
                                   style={{width: undefined, height: undefined, flex: 1}} />
                        </View>
                        <View className='w-1/2 p-4 pl-0'>
                            <Text style={textStyle} className='font-extrabold text-2xl text-right'>...For Takeaway?</Text>
                            <Text style={textStyle} className='text-right p-1'>Order for collection </Text>

                        </View>

                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => setStateSelected(3)}
                                      style={[
                                          shadowStyle,
                                          {
                                              backgroundColor: colors.card,
                                              borderColor: stateSelected === 3?  colors.link : colors.text,
                                              shadowColor: stateSelected === 3? colors.link: colors.text,
                                          }
                                      ]}
                                      className='my-2 h-40 flex-row border-y-4'>

                        <View className='w-1/2 p-4 pr-0'>
                            <Text style={textStyle} className='font-extrabold text-2xl text-center'>...Or to You?</Text>
                            <Text style={textStyle}>Order for delivery </Text>
                        </View>

                        <View className='w-1/2 p-2'>
                            <Image source={require('@/assets/images/food-delivery.png')}
                                   resizeMode='contain'
                                   style={{width: undefined, height: undefined, flex: 1}} />
                        </View>
                    </TouchableOpacity>
                </View>

            </Modal>
        </View>
    )
}