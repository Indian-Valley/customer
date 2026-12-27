import ToastMessage from '@/src/components/ui/ToastMessage'

export const toastConfig = {
    success: params => <ToastMessage {...params}/>,
    error: params => <ToastMessage {...params}/>
}
