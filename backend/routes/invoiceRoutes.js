import express from "express";

import {
  createInvoiceFromQuote,
  getAllInvoices,
  getInvoiceById,
  updateInvoiceStatus,
  getInvoiceStats,
  updateInvoice,
  deleteInvoice,
  searchInvoices,
  getInvoicesByStatus,
  downloadInvoicePdf,
  sendInvoiceReminder,
  sendInvoiceEmails,
  previewInvoiceEmails,
} from "../controllers/invoiceController.js";

import { authenticateUser } from "../middleware/authMiddleware.js";

const router = express.Router();

// ===== Dashboard =====
router.get(
  "/stats",
  authenticateUser,
  getInvoiceStats
);

// ===== Search =====
router.get(
  "/search",
  authenticateUser,
  searchInvoices
);

// ===== Filter =====
router.get(
  "/status/:status",
  authenticateUser,
  getInvoicesByStatus
);

// ===== Create from quote =====
router.post(
  "/from-quote/:quoteId",
  authenticateUser,
  createInvoiceFromQuote
);

// ===== Get all =====
router.get(
  "/",
  authenticateUser,
  getAllInvoices
);

// ===== PDF =====
router.get(
  "/pdf/:id",
  authenticateUser,
  downloadInvoicePdf
);

// ===== Email preview =====
router.post(
  "/email-preview",
  authenticateUser,
  previewInvoiceEmails
);

// ===== Email batch =====
router.post(
  "/send",
  authenticateUser,
  sendInvoiceEmails
);

// ===== Reminder =====
router.post(
  "/:id/remind",
  authenticateUser,
  sendInvoiceReminder
);

// ===== Get one =====
router.get(
  "/:id",
  authenticateUser,
  getInvoiceById
);

// ===== Update =====
router.put(
  "/:id",
  authenticateUser,
  updateInvoice
);

// ===== Update status =====
router.patch(
  "/:id/status",
  authenticateUser,
  updateInvoiceStatus
);

// ===== Delete =====
router.delete(
  "/:id",
  authenticateUser,
  deleteInvoice
);

export default router;