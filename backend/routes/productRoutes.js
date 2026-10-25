import express from "express";
import {
  createProduct,
  getProducts,
  getProduct,
  updateProduct,
  deleteProduct,
  toggleProductStatus,
} from "../controllers/productController.js";

import { authenticateUser } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authenticateUser);

router.route("/")
  .get(getProducts)
  .post(createProduct);

router.route("/:id")
  .get(getProduct)
  .put(updateProduct)
  .delete(deleteProduct);

  router.patch(
  "/:id/toggle-status",
  authenticateUser,
  toggleProductStatus
);

export default router;