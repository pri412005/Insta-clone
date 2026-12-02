import { getErrorMessage } from "./errorHandler";
import toast from "react-hot-toast";

export const handleApi = async ({
    apiCall,
    setLoading,
    setErrors,
    onSuccess,
    errorMessage = "Something went wrong"
}) => {
    try {
        setLoading?.(true);

        const data = await apiCall();

        if (data?.success === false) {
            throw new Error(data.message || errorMessage);
        }

        onSuccess?.(data);

        return data;

    } catch (error) {
        const message = getErrorMessage(error, errorMessage);

        setErrors?.({ api: message });
        toast.error(message);

        throw error;

    } finally {
        setLoading?.(false);
    }
};