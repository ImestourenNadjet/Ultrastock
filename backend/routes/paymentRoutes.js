import express from "express";

import {
  createPayment,
  getPaymentsByInvoice,
  getPaymentById,
  updatePayment,
  deletePayment,
  getPaymentStats,
} from "../controllers/paymentController.js";

import { authenticateUser } from "../middleware/authMiddleware.js";

const router = express.Router();

// Statistiques
router.get(
  "/stats",
  authenticateUser,
  getPaymentStats
);

// Paiements d'une facture
router.get(
  "/invoice/:invoiceId",
  authenticateUser,
  getPaymentsByInvoice
);

// Un paiement
router.get(
  "/:id",
  authenticateUser,
  getPaymentById
);

// Créer un paiement
router.post(
  "/:invoiceId",
  authenticateUser,
  createPayment
);

// Modifier
router.put(
  "/:id",
  authenticateUser,
  updatePayment
);

// Supprimer
router.delete(
  "/:id",
  authenticateUser,
  deletePayment
);

export default router;