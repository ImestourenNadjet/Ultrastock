import express from "express";
import * as authController from "../controllers/authController.js";
import { authenticateUser } from "../middleware/authMiddleware.js";
import { authorizePermissions } from "../middleware/authMiddleware.js";
const router = express.Router();

// AUTH
router.post("/register", authController.register);
router.post("/login", authController.login);

// PROFILE
router.get("/me", authenticateUser, authController.getCurrentUser);

// ADMIN ONLY
router.get(
  "/admin",
  authenticateUser,
  authorizePermissions("admin"),
  (req, res) => {
    res.json({ message: "Admin access granted" });
  }
);

export default router;

