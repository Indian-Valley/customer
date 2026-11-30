import EventSource from "react-native-sse"

import ENDPOINTS from "@/src/apiManager/EndPoints"
import { supabase } from "@/src/lib/supabase"

const BASE_URL = 'https://indian-valley-server.onrender.com'
// const BASE_URL = 'http://localhost:3000'

// The signed-in user's Supabase access token, or null for guests. getSession() returns the
// cached session and refreshes it first if it has expired, so this is cheap to call per request.
async function getAccessToken() {
    try {
        const { data } = await supabase.auth.getSession()
        return data?.session?.access_token ?? null
    } catch (err) {
        console.log('Failed to read auth session', err)
        return null
    }
}

class APIMethods {
    // Every request carries the user's token when there is one; the server identifies the
    // customer from it. Public endpoints (menu, app data) simply ignore it.
    static async apiRequest(method, url, body = {}) {
        const token = await getAccessToken()
        const headers = {}
        if (token) headers.Authorization = `Bearer ${token}`

        const hasBody = Object.keys(body).length > 0
        if (hasBody) headers['Content-Type'] = 'application/json'

        const res = await fetch(BASE_URL + url, {
            method,
            headers,
            ...(hasBody? { body: JSON.stringify(body) } : {})
        })
        return res.json()
    }

    static get(url) {
        return this.apiRequest('GET', url);
    }

    static post(url, data) {
        return this.apiRequest('POST', url, data);
    }

    static put(url, data) {
        return this.apiRequest('PUT', url, data);
    }

    static patch(url, data) {
        return this.apiRequest('PATCH', url, data);
    }

    static delete(url, data) {
        return this.apiRequest('DELETE', url, data);
    }

    // SSE can't refresh its headers mid-connection, so callers pass a fresh token when
    // (re)connecting. See useCustomerSSE.
    static events(id, token) {
        return new EventSource(BASE_URL + ENDPOINTS.EVENTS(id), {
            headers: {
                "Content-Type": "text/event-stream",
                Authorization: `Bearer ${token}`
            },
            method: "GET",
            pollingInterval: 25000
        });
    }

    static getAccessToken() {
        return getAccessToken()
    }
}

export default APIMethods;
