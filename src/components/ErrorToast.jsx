import { useTheme } from '@/src/contexts/ThemeContext'
import { Icon } from '@rneui/themed'
import { Text, View } from 'react-native'

export function ErrorToast(props) { // text1, text2
    const { colors } = useTheme()

    return (
        <View className='rounded-2xl overflow-hidden shadow-2xl border-2' style={{borderColor: colors.danger, backgroundColor: colors.toastBg}}>
            <View className="flex-row items-center p-4 w-4/5">
                <Icon name='error'
                      type='material'
                      size={28}
                      color={colors.danger}/>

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