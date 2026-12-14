import { useAuth } from '../feature/auth/hook/useAuth'
import { Navigate } from 'react-router-dom'

const Protected = ({ children }) => {

    const { user} = useAuth()
    if (!user) {
        return <Navigate to="/login" />
    }

    return children
}

export default Protected