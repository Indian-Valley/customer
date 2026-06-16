import { useTheme } from '@/src/contexts/ThemeContext'
import { Icon } from '@rneui/themed'
import { Text, View } from 'react-native'

export function ThemedToast(props) {
    const { colors } = useTheme()

    const iconName = {
        success: 'check-circle',
        info: 'info',
        error: 'error',
        statusReadyForCollection: 'hand-package',
        statusDelivering: 'moped',
        statusCompleted: 'done-outline',
    }[props.icon] || 'notifications'

    const iconColor = {
        success: '#22c55e',
        error: '#ef4444',
        info: '#3b82f6'
    }[props.icon] || colors.text

    return (
        <View className='rounded-2xl overflow-hidden shadow-2xl border-2' style={{borderColor: colors.toastBorder, backgroundColor: colors.toastBg}}>
            <View className="flex-row items-center p-4 w-4/5">
                <Icon name={iconName}
                      type='material'
                      size={28}
                      color={iconColor}/>

                <View className='mx-4 flex-1'>
                    {props.text1?
                        <Text style={{ color: colors.toastTitle }} className='text-lg font-bold'>
                            {props.text1}
                        </Text>
                    : null}
                    {props.text2?
                        <Text style={{ color: colors.toastText }} className='mt-1'>
                            {props.text2}
                        </Text>
                    : null}
                </View>
            </View>
        </View>
    )
}