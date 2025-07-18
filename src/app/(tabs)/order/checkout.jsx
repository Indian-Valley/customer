import {useSafeAreaInsets} from "react-native-safe-area-context";
import {Alert, Image, ScrollView, Text, TouchableOpacity, View} from "react-native";
import React, {useState} from "react";
import {useTheme} from "@react-navigation/native";
import Header from "../../../components/Header";
import LoadingButton from "../../../components/LoadingButton";
import {useDispatch, useSelector} from "react-redux";
import {selectIsASAP, selectOrderTotal, selectOrderType, selectSelectedTime,
    setOrderTotal} from "../../../slices/orderDetailsSlice";
import {numCartItems, selectCartItems, selectCartTotal, removeFromCart} from "../../../slices/cartSlice";
import {useRouter} from "expo-router";
import {Icon} from "@rneui/themed";
import ChangeOrderDetailsButton from "../../../components/order/ChangeOrderDetailsButton";
import ApiManager from "../../../apiManager/apiManager";
import {useStripe} from "@stripe/stripe-react-native";

export default function Checkout() {

    const { initPaymentSheet, presentPaymentSheet } = useStripe();
    const [loading, setLoading] = useState(false);

    const insets = useSafeAreaInsets()
    const {colors, textStyle, shadowStyle} = useTheme()
    const navigation =  useRouter();

    const [groupedItems, setGroupedItems] = React.useState([]);

    const totalCartItems = useSelector(numCartItems)
    const cartTotal = useSelector(selectCartTotal)
    const cartItems = useSelector(selectCartItems)

    const orderType = useSelector(selectOrderType)
    const orderTotal = useSelector(selectOrderTotal)
    const selectedTime = useSelector(selectSelectedTime)
    const isASAP = useSelector(selectIsASAP)
    const dispatch = useDispatch();

    const SERVICE_FEE = 0.5
    const MIN_DELIVERY_SPEND = 12
    const DELIVERY_FEE = 2
    const [discounts, setDiscounts] = useState(0)

    const calculateDiscounts = () => {
        let discount = 0
        // check free delivery...
        if (cartTotal > MIN_DELIVERY_SPEND) discount += DELIVERY_FEE
        // check cash collections...
        setDiscounts(discount)
    }

    const initializePaymentSheet = async () => {
        const {
            paymentIntent,
            ephemeralKey,
            customer,
        } = await ApiManager.loadCheckout()

        const { error } = await initPaymentSheet({
            merchantDisplayName: "Indian Valley",
            customerId: customer,
            customerEphemeralKeySecret: ephemeralKey,
            paymentIntentClientSecret: paymentIntent,
            // Set `allowsDelayedPaymentMethods` to true if your business can handle payment
            //methods that complete payment after a delay, like SEPA Debit and Sofort.
            allowsDelayedPaymentMethods: false,
            defaultBillingDetails: {
                name: 'Jane Doe',
            }
        });
        if (!error) {
            setLoading(true);
        }
    };

    const openPaymentSheet = async () => {
        const {error} = await presentPaymentSheet();

        if (error) {
            Alert.alert(`Error code: ${error.code}`, error.message);
        } else {
            navigation.navigate('/order/preparing-order')
        }
    };

    React.useEffect(() => {

        initializePaymentSheet();

        setGroupedItems(cartItems.reduce((group, item) => {
            let listIndex = -1;
            for (let i = 0; i < group.length; i++) {
                if (group[i].name === item.name) {
                    listIndex = i;
                    break
                }
            }

            if (listIndex !== -1) {
                group[listIndex].quantity += 1;
            } else {
                group.push({"name":item.name, 'id':item.id,"quantity":1, "price":item.price});
            }
            return group;
        }, []))

        calculateDiscounts()
        dispatch(setOrderTotal(cartTotal + SERVICE_FEE + DELIVERY_FEE - discounts))
    }, [cartItems])

    return (
        <View style={{backgroundColor: colors.background}} className="w-full h-screen">

            <Header hasBack={true} title='Checkout'/>


                    <View style={{backgroundColor: colors.primaryTransparent(0.3)}}
                          className="flex-row p-4 items-center">
                        {orderType==='Delivery'? (
                            <Image source={require("@/assets/images/food-delivery.png")} className="w-18 h-18"/>
                        ) : (
                            <Image source={require("@/assets/images/takeaway.png")} className="w-16 h-16"/>
                        )}
                        <Text style={textStyle} className="flex-1 pl-4">{orderType} in {isASAP? 'ASAP': selectedTime}</Text>
                        <ChangeOrderDetailsButton/>
                    </View>

                    {totalCartItems===0 ? (
                        <View className='flex-1'>
                            <View className='flex-col items-center justify-center my-auto'>
                                <Icon name='production-quantity-limits' size={64} color={colors.text}/>
                                <Text style={textStyle} className="font-bold m-4 text-xl">Cart Empty</Text>

                            </View>
                        </View>
                    ) : (<>

                        <ScrollView className="pt-4"
                                    showsVerticalScrollIndicator={false}
                                    contentContainerStyle={{ paddingBottom: 50 }}>
                            {
                                groupedItems.map((dish, index) =>
                                    <View key={index}
                                          style={{backgroundColor:colors.card}}
                                          className="flex-row items-center space-x-3 py-2 px-4 rounded-3xl mx-2 mb-3 shadow-md">
                                        <Text style={textStyle} className="font-bold">
                                            {dish.quantity} x
                                        </Text>
                                        <Text style={textStyle} className="font-bold flex-1">{dish.name}</Text>
                                        <Text style={textStyle} className="font-semibold text-xs">{`£${dish.price.toFixed(2)}`}</Text>
                                        <TouchableOpacity
                                            onPress={() => dispatch(removeFromCart({id: dish.id}))}
                                            style={{backgroundColor: colors.link}}
                                            className="p-1 rounded-full">
                                            <Icon name='remove' size={20} color={colors.linkText}/>
                                        </TouchableOpacity>
                                    </View>
                                )
                            }
                        </ScrollView>
                        <View style={{backgroundColor: colors.primaryTransparent(0.2)}}
                              className="py-8 px-8 rounded-t-3xl space-y-1 mt-auto">

                            <View className="flex-row justify-between items-center mb-1">
                                <Text style={textStyle}>Subtotal</Text>
                                <Text style={textStyle}>{`£${cartTotal.toFixed(2)}`}</Text>
                            </View>
                            {orderType==='Delivery'?
                                <View className="flex-row justify-between">
                                    <Text style={textStyle} className="text-sm">Delivery Fee</Text>
                                    <Text style={textStyle} className="text-sm">{cartTotal>MIN_DELIVERY_SPEND?'FREE':`£${DELIVERY_FEE.toFixed(2)}`}</Text>
                                </View>
                                : null
                            }
                            <View className="flex-row justify-between  mb-1">
                                <Text style={textStyle} className="text-sm">Service Fee</Text>
                                <Text style={textStyle} className="text-sm">{`£${SERVICE_FEE.toFixed(2)}`}</Text>
                            </View>
                            {discounts>0?
                                <View className="flex-row justify-between mb-2">
                                    <Text style={textStyle} className="text-sm">Discounts</Text>
                                    <Text style={textStyle} className="text-sm">{`-£${discounts.toFixed(2)}`}</Text>
                                </View>
                                : null
                            }
                            <View className="flex-row justify-between mb-4 items-center">
                                <Text style={textStyle} className="font-extrabold ">Order Total</Text>
                                <Text style={textStyle} className="font-extrabold">{`£${orderTotal.toFixed(2)}`}</Text>
                            </View>

                            <View>
                                <LoadingButton onPress={openPaymentSheet}
                                               // active={!loading}
                                               style={{backgroundColor: colors.primary}}
                                               text='Checkout'/>
                            </View>
                        </View>
                    </>)}

        </View>
    )
}