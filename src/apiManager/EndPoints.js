const ENDPOINTS = {
    CUSTOMERS: (id) => `/customers/${id}`,

    ORDERS: () => `/orders`,
    SPECIFIC_ORDER: (id) => `/orders/${id}`,
    CUSTOMER_ADDRESS: (id)=> `/addresses/${id}`,
    ADDRESS: ()=> `/addresses`,
    MENU_ITEMS: ()=> `/menu/items`,
    MENU_CATEGORIES: ()=> `/menu/categories`,

    USER_ORDERS: (id) => `/customers/previous-orders/${id}`,

    STRIPE_KEYS: () => `/stripe/keys`,
    STRIPE_CHECKOUT: () => `/stripe/checkout`,

    EVENTS: (id) => `/events/customers/${id}`,
}

export default ENDPOINTS;