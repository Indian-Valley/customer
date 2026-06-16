import ApiManager from '@/src/apiManager/apiManager'
import { useAuth } from '@/src/contexts/AuthContexts'
import { useTheme } from '@/src/contexts/ThemeContext'
import { formatDateShort } from '@/src/utils/formatter'
import { Icon } from '@rneui/themed'
import React, { useEffect, useState } from 'react'
import { ActivityIndicator, Alert, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import BackButton from './BackButton'

export default function Header({ title, hasBack = false, showNotifBtn = false, useSafeArea = true, backPress }) {

    const insets = useSafeAreaInsets()

    const { colors, textStyle, shadowStyle } = useTheme()

    const { user, userDataLoading } = useAuth()

    const n = {
        title: 'new notif',
        message: 'new notification message',
        time: new Date()
    }
    const [showNotifications, setShowNotifications] = useState(false)
    const [notifs, setNotifs] = useState(null)

    const fetchNotifs = async () => {
        const res = await ApiManager.getNotifications(user.customer_id)

        console.log(res)
        if (res.success) {
            setNotifs(res.data)
        } else {
            console.log(res.error)
            Alert.alert('Error!', res.error)
        }
    }

    useEffect(() => {

        if (!userDataLoading && user.customer_id) {
            fetchNotifs()
        }
    }, [userDataLoading])

    const showNotifModal = () => {
        fetchNotifs()
        setShowNotifications(true)
    }
    return (<>

        {showNotifications && (
            <View style={{ opacity: 0.6 }} className="w-full h-full bg-black absolute z-50 top-0 left-0"/>
        )}
        <View style={{
                    backgroundColor: colors.card,
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    paddingTop: useSafeArea? insets.top : 0
                }}
              className="relative border-gray-500">

            <View className="items-center justify-between flex-row">
                {hasBack?
                 <BackButton backPress={backPress}/> :
                 <View className="w-10 h-10 m-2"/>
                }
                <Text style={textStyle} className="m-2 font-bold text-lg">{title}</Text>
                {showNotifBtn? (
                    <TouchableOpacity onPress={showNotifModal}
                                      style={[{ backgroundColor: colors.link }, shadowStyle]}
                                      className="z-10 m-2 w-10 h-10 rounded-full items-center justify-center">
                        <Icon name="bell" type="feather" size={20} color={colors.linkText}/>
                    </TouchableOpacity>
                ) : (
                     <View className="w-10 h-10 m-2"/>
                 )}
            </View>
            <Modal visible={showNotifications} animationType="slide" transparent={true} className="h-full">
                <View className="flex-1">
                    <TouchableOpacity className="z-50 flex-1" onPress={() => { setShowNotifications(false) }}/>
                    <View className="z-50 " style={[
                        { paddingBottom: Math.max(insets.bottom, 16), backgroundColor: colors.background },
                        styles.modalContainer, shadowStyle
                    ]}>
                        <View style={styles.modalDragHandleContainer}>
                            <View style={[styles.modalDragHandle, { backgroundColor: colors.border }]}/>
                        </View>
                        <View className="flex-row justify-between items-center px-6 py-4 border-b"
                              style={{ borderBottomColor: colors.border + '55' }}>
                            <Icon name="bell" type="feather" size={24} color={colors.text}/>
                            <Text style={textStyle} className="text-xl font-bold">Notifications</Text>
                            <TouchableOpacity style={[styles.modalCloseBtn, { backgroundColor: colors.link }]}
                                              onPress={() => setShowNotifications(false)}>
                                <Icon name="close" color={colors.text} size={20}/>
                            </TouchableOpacity>
                        </View>
                        <ScrollView className="p-6" style={{ minHeight: '50%', maxHeight: '75%' }}>
                            {notifs === null? (
                                <View>
                                    <ActivityIndicator size="large" color={colors.text}/>
                                </View>
                            ) : notifs.length === 0? (
                                <View>
                                    <Text style={textStyle} className="font-bold">No Notifications</Text>
                                </View>
                            ) : (
                                    notifs.map((n, index) =>
                                        <View className="m-2 p-4 flex-row justify-between items-center rounded-xl"
                                              style={{ backgroundColor: colors.card }} key={index}>
                                            <View className='w-3/4'>
                                                <Text style={textStyle} className="font-bold text-lg">{n.title}</Text>
                                                <Text style={textStyle} className="text-xs">{n.message}</Text>
                                            </View>
                                            <Text style={textStyle}
                                                  className="text-sm w-1/4 text-right">{formatDateShort(n.created_at)}</Text>
                                        </View>
                                    )
                                )}
                        </ScrollView>
                    </View>

                </View>
            </Modal>
        </View>
    </>)
}

const styles = StyleSheet.create({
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
    }
})