import { createContext, useContext, useState } from 'react'

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {

    const [userDataLoading, setUserDataLoading] = useState(false)
    const [user, setUser] = useState(null)

    const setAuth = (authUser) => {
        setUser(authUser)
    }

    const setUserData = userData => {
        setUser({ ...userData })
    }

    // Functional update: callers (e.g. sign-up, checkout) often hold a stale `user` from an
    // earlier render, so merge into the latest state rather than the captured value.
    const updateUserData = userData => {
        setUser(prev => ({ ...prev, ...userData }))
    }

    return (
        <AuthContext.Provider
            value={{ user, setAuth, setUserData, updateUserData, userDataLoading, setUserDataLoading }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => useContext(AuthContext)