import express from "express";
import {
  createQuote,
  getAllQuotes,
    getQuoteById,
    updateQuote,
    deleteQuote,
    getQuoteStats,
    downloadQuotePdf,
    updateQuoteStatus,
    duplicateQuote,
} from "../controllers/quoteController.js";

import { authenticateUser } from "../middleware/authMiddleware.js";

const router = express.Router();
router.get("/stats", authenticateUser, getQuoteStats);
router.get("/pdf/:id", authenticateUser, downloadQuotePdf);

router.post("/", authenticateUser, createQuote);

router.get("/", authenticateUser, getAllQuotes);

router.get("/:id", authenticateUser, getQuoteById);

router.put("/:id", authenticateUser, updateQuote);

router.delete("/:id", authenticateUser, deleteQuote);
router.patch( "/:id/status", authenticateUser, updateQuoteStatus);
router.post( "/:id/duplicate", authenticateUser, duplicateQuote);
export default router;
