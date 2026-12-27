/**
 * What customers can choose the first time they're asked about notifications. Settings has a switch
 * for each kind. Offers are advertising, so they're only sent to people who picked them, and none
 * of these is picked for them (App Store guideline 4.5.4).
 */
export const NOTIFICATION_CHOICES = [
    {
        icon: 'bell-ring-outline',
        title: 'Orders and offers',
        subtitle: 'Order updates, deals and news',
        settings: { notificationsEnabled: true, notificationsOrderStatus: true, notificationsOffers: true, notificationsOther: true }
    },
    {
        icon: 'moped-outline',
        title: 'Orders only',
        subtitle: 'When it\'s on its way or ready',
        settings: { notificationsEnabled: true, notificationsOrderStatus: true, notificationsOffers: false, notificationsOther: false }
    },
    {
        icon: 'bell-off-outline',
        title: 'Off',
        subtitle: 'Follow your order in the app',
        settings: { notificationsEnabled: false, notificationsOffers: false, notificationsOther: false }
    }
]
