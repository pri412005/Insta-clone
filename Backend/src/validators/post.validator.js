import { body } from "express-validator";

export const createPostValidator = [
    body("caption")
        .trim()
        .notEmpty()
        .withMessage("Caption is required")
        .bail()
        .isLength({ max: 2200 })
        .withMessage("Caption cannot exceed 2200 characters"),


    body("images")
        .custom((value, { req }) => {
            if (!req.files || req.files.length === 0) {
                throw new Error("At least one image is required");
            }

            if (req.files.length > 10) {
                throw new Error("You can upload maximum 10 images");
            }

            const allowedTypes = ["image/png", "image/jpeg", "image/webp"];

            for (const file of req.files) {
                if (!allowedTypes.includes(file.mimetype)) {
                    throw new Error("Only PNG, JPG and WEBP images are allowed");
                }

                if (file.size > 10 * 1024 * 1024) {
                    throw new Error("Each image must be under 10MB");
                }
            }

            return true;
        }),
];