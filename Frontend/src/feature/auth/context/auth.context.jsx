import { createContext, useEffect, useState } from 'react'
import { getCurrentUser } from '../services/auth.api'

export const AuthContext = createContext()

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null)

    const [profileUser, setProfileUser] = useState(null)

    const [authLoading, setAuthLoading] = useState(true)

    const [profileLoading, setProfileLoading] = useState(false)

    const [profilePosts, setProfilePosts] = useState([])

    const [search, setSearch] = useState("")


    const handlegetCurrentUser = async () => {
        try {
            const data = await getCurrentUser()
            await new Promise(resolve => setTimeout(resolve, 3000))
            setUser(data.user)

        } catch (error) {
            if (error?.response?.status === 401) {
                setUser(null)
            }
        } finally {
            setAuthLoading(false)
        }
    }
    useEffect(() => {
        handlegetCurrentUser()
    }, [])

    return (

        <AuthContext.Provider
            value={{

                user,
                setUser,

                profileUser,
                setProfileUser,

                authLoading,
                setAuthLoading,

                profileLoading,
                setProfileLoading,

                search,
                setSearch,

                profilePosts,
                setProfilePosts,

                handlegetCurrentUser

            }}
        >

            {children}

        </AuthContext.Provider>

    )

}