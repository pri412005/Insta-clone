import { useAuth } from '../feature/auth/hook/useAuth'
import { Navigate } from 'react-router-dom'
import Loader from './Loader'

const Protected = ({ children }) => {

    const { user, authLoading } = useAuth()

    if (authLoading) {
        return <Loader/>
    }
    if (!user) {
        return <Navigate to="/login" />
    }

    return children
}

export default Protected