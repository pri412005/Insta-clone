import { useContext } from 'react'
import { AuthContext } from '../context/auth.context'

import {
    login,
    register,
    registerResetOTP,
    logout,
    verifyUser,
    updateProfileApi,
    getUserByIdApi
} from '../services/auth.api'

import { handleApi } from '../../shared/utils/apihandler'

export const useAuth = () => {

    const {
        user,
        setUser,

        authLoading,
        setAuthLoading,

        profileLoading,
        setProfileLoading,

        profileUser,
        setProfileUser,

        profilePosts,
        setProfilePosts

    } = useContext(AuthContext)


    const handleRegister = async (formData, setErrors) => {

        return handleApi({

            apiCall: () => register(formData),

            setLoading: setAuthLoading,

            setErrors,

            errorMessage: "Registration failed"

        })

    }
    const handleResendOTP = async (formData, setErrors) => {
        return handleApi({

            apiCall: () => registerResetOTP(formData),

            setLoading: setAuthLoading,

            setErrors,

            errorMessage: "Registration ResendOTP failed"

        })
    }
    const handleVerifyUser = async (formData, setErrors) => {
        return handleApi({
            apiCall: () => verifyUser(formData),
            setLoading: setAuthLoading,
            setErrors,
            onSuccess: (data) => {
                setUser(data.user)
            },
            errorMessage: "OTP verification failed"
        })
    }
    const handleLogin = async (formData, setErrors) => {

        return handleApi({

            apiCall: () => login(formData),

            setLoading: setAuthLoading,

            setErrors,

            onSuccess: (data) => {

                setUser(data.user)
            },

            errorMessage: "Login failed"

        })

    }
    const handleLogout = async () => {

        return handleApi({

            apiCall: () => logout(),

            setLoading: setAuthLoading,

            onSuccess: () => {

                setUser(null)

            }

        })

    }
    const handleUpdateProfile = async (formData) => {

        return handleApi({

            apiCall: () => updateProfileApi(formData),

            setLoading: setAuthLoading,

            onSuccess: (data) => {

                if (data?.user) {

                    setUser(data.user)

                }

            }

        })

    }
    const handleGetUserById = async (id) => {

        return handleApi({

            apiCall: () => getUserByIdApi(id),

            setLoading: setProfileLoading,

            onSuccess: (data) => {

                if (data?.user) {

                    setProfileUser(data.user)

                }

                if (data?.posts) {

                    setProfilePosts(data.posts)

                }

            },

            errorMessage: "Failed to fetch user details"

        })

    }



    return {

        user,
        setUser,

        authLoading,
        profileLoading,

        profileUser,
        setProfileUser,

        profilePosts,
        setProfilePosts,

        handleLogin,
        handleRegister,
        handleResendOTP,
        handleVerifyUser,
        handleLogout,
        handleUpdateProfile,
        handleGetUserById
    }

}