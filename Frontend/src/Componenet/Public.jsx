import { useAuth } from "../feature/auth/hook/useAuth";
import { Navigate } from "react-router";

const Public = ({ children }) => {
    const { user } = useAuth();

    if (user) {
        return <Navigate to="/" />;
    }

    return children;
};

export default Public;