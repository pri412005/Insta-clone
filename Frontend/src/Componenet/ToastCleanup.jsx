import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { toast } from "react-hot-toast";

const ToastCleanup = () => {
    const location = useLocation();
    useEffect(() => {
        toast.remove();
    }, [location.pathname]);

    return null;
};

export default ToastCleanup;