import Toast from 'react-native-toast-message';

export default function showOrderStatusToast(status) {
    let title = 'Order Status Updated!';
    let message, icon;

    console.log(status)

    switch (status) {
        case 'PENDING':
            message = 'Your order is being prepared';
            icon = 'statusPlaced';
            break;
        case 'READY TO COLLECT':
            message = 'Your order is ready to collect!';
            icon = 'statusReadyToCollect';
            break;
        case 'DELIVERING':
            message = 'Your order is on the way!';
            icon = 'statusDelivering';
            break;
        case 'COMPLETED':
            message = 'Enjoy your meal! Please leave a review!';
            icon = 'statusCompleted';
            break;
        default:
            message = 'Your order status has changed';
            icon = 'statusChanged';
    }

    Toast.show({
        type: 'success',
        icon: icon,
        text1: title,
        text2: message,
        position: 'top',
        visibilityTime: 3000,
    });
}

export function showPostToast(title, message) {
    Toast.show({
        type: 'success',
        text1: title,
        text2: message,
        position: 'top',
        visibilityTime: 6000,
    });
}
