import { body } from "express-validator";
import { withValidationErrors } from "../middleware/validationMiddleware.js";
import User from "../models/User.js";

export const validateRegisterInput = withValidationErrors([
  body("name").notEmpty().withMessage("name is required"),

  body("email")
    .notEmpty()
    .withMessage("email is required")
    .isEmail()
    .withMessage("invalid email format")
    .custom(async (email) => {
      const user = await User.findOne({ email });
      if (user) {
        throw new Error("email already exists");
      }
    }),

  body("password")
    .notEmpty()
    .withMessage("password is required")
    .isLength({ min: 8 })
    .withMessage("password must be at least 8 characters long"),
]);