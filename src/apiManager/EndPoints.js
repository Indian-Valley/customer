const ENDPOINTS = {

    APP_DATA: () => `/app-data`,

    CUSTOMERS: (id) => `/customers/${id}`,
    CUSTOMER_SIGNUP: () => `/customer-signup`,
    DELETE_CUSTOMER: () => `/customer`,

    PUSH_TOKENS: () => `/push-tokens`,
    NOTIFICATIONS: (id) => `/notifications/${id}`,
    NOTIFICATION_PREFERENCES: () => `/notification-preferences`,

    ORDERS: () => `/orders`,
    SPECIFIC_ORDER: (id) => `/orders/${id}`,
    CUSTOMER_ADDRESS: (id)=> `/addresses/customer/${id}`,
    SPECIFIC_ADDRESS: (id)=> `/addresses/${id}`,
    ADDRESS: ()=> `/addresses`,
    MENU_ITEMS: ()=> `/menu/items`,
    MENU_CATEGORIES: ()=> `/menu/categories`,

    USER_PREV_ORDERS: (id) => `/customers/previous-orders/${id}`,
    USER_CURRENT_ORDERS: (id) => `/customers/current-orders/${id}`,

    STRIPE_KEYS: () => `/stripe/keys`,
    STRIPE_CHECKOUT: () => `/stripe/checkout`,

    POINTS: (id) => `/points/${id}`,
    CUSTOMER_POINTS: (id) => `/customers/${id}/points`,
    VALIDATE_POINTS_REDEMPTION: () => `/points/validate`,
    NEW_POINTS_TRANSACTION: () => `/points`,

    EVENTS: (id) => `/events/customer/${id}`,
}

export default ENDPOINTS;