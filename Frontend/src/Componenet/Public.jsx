import { useAuth } from "../feature/auth/hook/useAuth";
import { Navigate } from "react-router";
import Loader from "./Loader";

const Public = ({ children }) => {
    const { user, authLoading } = useAuth();

    if (authLoading) {
        return <Loader/>
    }

    if (user) {
        return <Navigate to="/" />;
    }

    return children;
};

export default Public;