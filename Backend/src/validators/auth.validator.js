import { body } from "express-validator";
import commonPasswords from "../utils/commonPasswords.js";

export const registerValidation = [
  body("username")
    .trim()
    .toLowerCase()
    .notEmpty().withMessage("Username is required")
    .isLength({ min: 3, max: 20 }).withMessage("Username must be 3-20 characters")
    .matches(/^(?=.*[a-zA-Z])[a-zA-Z0-9_]+$/).withMessage("Must contain letters; only numbers, letters, and underscores allowed"),

  body("email")
    .trim()
    .normalizeEmail()
    .isEmail().withMessage("Valid email required"),


  body("password")
    .isString()
    .withMessage("Password must be a string")
    .isLength({ min: 8, max: 128 })
    .withMessage("Password must be between 8 and 128 characters")
    .custom((password) => {
      if (commonPasswords.has(password.toLowerCase())) {
        throw new Error(
          "This password is weak. Please choose a more secure password."
        );
      }

      return true;
    })

];

export const loginValidation = [
  body("email")
    .trim()
    .normalizeEmail()
    .isEmail().withMessage("Valid email required"),

  body("password")
    .notEmpty().withMessage("Password is required")
];