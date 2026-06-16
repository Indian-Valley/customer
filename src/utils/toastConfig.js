import { ThemedToast } from '@/src/components/ThemedToast'
import { ErrorToast } from '@/src/components/ErrorToast'

export const toastConfig = {

    success: (props) => <ThemedToast {...props} />,
    error: (props) => <ErrorToast {...props} />
};