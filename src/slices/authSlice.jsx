import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import ApiManager from 'src/apiManager/apiManager'

const initialState = {
    user: null,
    loading: false,
    isAuthenticated: false,
}

export const fetchUserProfile = createAsyncThunk(
    'auth/fetchUserProfile',
    async (supabaseUser) => {
        const res = await ApiManager.getCustomerDetails(supabaseUser.id)
        if (!res.success)
            throw new Error('Profile fetch failed')
        return { ...supabaseUser, ...res.data }
    }
)

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        logout(state) {
            state.user = null
            state.isAuthenticated = false
        },
        setAuthUser(state, action) {
            state.user = action.payload
            state.isAuthenticated = true
        }
    },
    extraReducers: (builder) => {
        builder
        .addCase(fetchUserProfile.pending, (state) => {
            state.loading = true
        })
        .addCase(fetchUserProfile.fulfilled, (state, action) => {
            state.user = action.payload
            state.loading = false
            state.isAuthenticated = true
        })
        .addCase(fetchUserProfile.rejected, (state) => {
            state.loading = false
        })
    }
})

export const { logout, setAuthUser } = authSlice.actions
export default authSlice.reducer