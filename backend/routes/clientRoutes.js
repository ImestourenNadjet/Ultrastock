import express from "express";
import { createClient,
     getAllClients,
     getClientById,
     updateClient,
     deleteClient,
        getClientStats
    } from "../controllers/clientController.js";
import { authenticateUser } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/stats", authenticateUser, getClientStats);

router.post("/", authenticateUser, createClient);
router.get("/", authenticateUser, getAllClients);
router.get("/:id", authenticateUser, getClientById);
router.put("/:id", authenticateUser, updateClient);
router.delete("/:id", authenticateUser, deleteClient);

export default router;


