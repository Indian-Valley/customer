const ENDPOINTS = {

    APP_DATA: () => `/app-data`,

    CUSTOMERS: (id) => `/customers/${id}`,
    CUSTOMER_SIGNUP: () => `/customer-signup`,
    DELETE_CUSTOMER: () => `/customer`,

    ORDERS: () => `/orders`,
    SPECIFIC_ORDER: (id) => `/orders/${id}`,
    CUSTOMER_ADDRESS: (id)=> `/addresses/${id}`,
    ADDRESS: ()=> `/addresses`,
    MENU_ITEMS: ()=> `/menu/items`,
    MENU_CATEGORIES: ()=> `/menu/categories`,

    USER_PREV_ORDERS: (id) => `/customers/previous-orders/${id}`,
    USER_CURRENT_ORDERS: (id) => `/customers/current-orders/${id}`,

    STRIPE_KEYS: () => `/stripe/keys`,
    STRIPE_CHECKOUT: () => `/stripe/checkout`,

    POINTS: (id) => `/points/${id}`,
    NEW_POINTS_TRANSACTION: () => `/points`,

    EVENTS: (id) => `/events/customers/${id}`,
}

export default ENDPOINTS;