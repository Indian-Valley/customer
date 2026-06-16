import ENDPOINTS from "./EndPoints.js";
import APIMethods from "./apiMethods.js";

class ApiManager {

    static getAppData = () => {
        return APIMethods.get(ENDPOINTS.APP_DATA());
    }

    static getCustomerDetails = (id) => {
        return APIMethods.get(ENDPOINTS.CUSTOMERS(id));
    }
    static updateCustomerDetails = (id, data) => {
        return APIMethods.patch(ENDPOINTS.CUSTOMERS(id), data);
    }

    static getSpecificOrder = (id) => {
        return APIMethods.get(ENDPOINTS.SPECIFIC_ORDER(id));
    }

    static newOrder = (customer_name, customer_id, items, total_price, is_delivery, is_asap, target_time, payment_method, delivery_address, notes, points_redeemed, points_earned) => {
        return APIMethods.post(ENDPOINTS.ORDERS(), {customer_name, customer_id, items, total_price, is_delivery, is_asap, target_time, payment_method, delivery_address, notes, points_redeemed, points_earned});
    }

    static updateOrderStatus = (id, data) => {
        return APIMethods.patch(ENDPOINTS.SPECIFIC_ORDER(id), data);
    }

    static deleteOrder = (id) => {
        return APIMethods.delete(ENDPOINTS.SPECIFIC_ORDER(id));
    }

    static getCustomerAddress = (customer_id) => {
        return APIMethods.get(ENDPOINTS.CUSTOMER_ADDRESS(customer_id));
    }

    static addCustomerAddress = (customer_id, address) => {
        return APIMethods.post(ENDPOINTS.ADDRESS(), {customer_id, ...address});
    }

    static updateCustomerAddress = (address) => {
        return APIMethods.patch(ENDPOINTS.ADDRESS(), address);
    }

    static deleteAddress = (customer_id, address) => {
        return APIMethods.delete(ENDPOINTS.ADDRESS(), {customer_id, ...address});
    }

    static getPreviousOrders = (customer_id) => {
        return APIMethods.get(ENDPOINTS.USER_PREV_ORDERS(customer_id));
    }

    static getCurrentOrders = (customer_id) => {
        return APIMethods.get(ENDPOINTS.USER_CURRENT_ORDERS(customer_id));
    }

    static getMenuItems = () => {
        return APIMethods.get(ENDPOINTS.MENU_ITEMS());
    }
    static getMenuCategories = () => {
        return APIMethods.get(ENDPOINTS.MENU_CATEGORIES());
    }

    static getStripeKeys = () => {
        return APIMethods.get(ENDPOINTS.STRIPE_KEYS());
    }
    static loadCheckout = (stripe_id, items, delivery, points_redeemed) => {
        return APIMethods.post(ENDPOINTS.STRIPE_CHECKOUT(), {stripe_id, items, delivery, points_redeemed});
    }

    static newUserSignup = (user_id, email, firstName, lastName) => {
        return APIMethods.post(ENDPOINTS.CUSTOMER_SIGNUP(), {user_id, email, firstName, lastName});
    }

    static deleteAccount = (user_id) => {
        return APIMethods.delete(ENDPOINTS.DELETE_CUSTOMER(), {user_id});
    }

    static getPointsTransactions = (customer_id) => {
        return APIMethods.get(ENDPOINTS.POINTS(customer_id));
    }

    static validatePointsRedemption = (customer_id, points_redeemed) => {
        return APIMethods.post(ENDPOINTS.VALIDATE_POINTS_REDEMPTION(), {customer_id, points_redeemed});
    }
    static events = (id) => {
        return APIMethods.events(id);
    }

    static getNotifications = (customer_id) => {
        return APIMethods.get(ENDPOINTS.NOTIFICATIONS(customer_id))
    }
}
export default ApiManager;