import { validateFields } from "../utils/valiadation";
import toast from "react-hot-toast";

export const useFormHandler = (apiFunction, setErrors) => {
    return async (fields, onSuccess) => {
        const validationErrors = validateFields(fields);

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setErrors({});

        try {
            const data = await apiFunction(fields, setErrors);

            if (!data) return;

            if (data?.success) {
                toast.success(data.message || "Success 🎉");
            }

            onSuccess?.(data);

        } catch (error) {
            return;
        }
    };
};