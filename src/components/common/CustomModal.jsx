import { useTheme } from '@/src/contexts/ThemeContext'
import { Icon } from '@rneui/themed'
import { KeyboardAvoidingView, Modal, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'


export default function CustomModal({ title, showModal, setShowModal, children }) {

    const { colors, shadowStyle, textStyle } = useTheme()
    const insets = useSafeAreaInsets()

    return (<>

        {/* ── Modal Background ── */}
        {(showModal) && (
            <View style={{ opacity: 0.6 }} className="w-full h-full bg-black absolute z-40 top-0 left-0"/>
        )}

        <Modal visible={showModal} animationType="slide" className="z-50" transparent={true}
               onRequestClose={() => setShowModal(false)}>
            <View className="flex-1">
                <TouchableOpacity className=" flex-1 " onPress={() => { setShowModal(false) }}/>

                <KeyboardAvoidingView behavior={Platform.OS === 'ios'? 'padding' : 'height'}
                                      style={[
                                          {
                                              paddingBottom: Math.max(insets.bottom, 16),
                                              marginTop: insets.top,
                                              backgroundColor: colors.background,
                                              left: 0
                                          }, styles.modalContainer, shadowStyle
                                      ]}>

                    <View style={styles.modalDragHandleContainer}>
                        <View style={[styles.modalDragHandle, { backgroundColor: colors.border + '66' }]}/>
                    </View>
                    <View className="flex-row justify-between items-center px-6 py-4 border-b"
                          style={{ borderBottomColor: colors.border + '22' }}>
                        <Text style={textStyle} className="text-xl font-bold">{title}</Text>
                        <TouchableOpacity
                            style={[styles.modalCloseBtn, { backgroundColor: colors.border + '22' }]}
                            onPress={() => setShowModal(false)}>
                            <Icon name="close" color={colors.text} size={20}/>
                        </TouchableOpacity>
                    </View>
                    <View className="pt-2">
                        {children}
                    </View>

                </KeyboardAvoidingView>
            </View>
        </Modal>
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