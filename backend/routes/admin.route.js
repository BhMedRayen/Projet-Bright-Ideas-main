import express from "express";
import {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getAllIdeas,
  getIdeaById,
  deleteIdea,
  getStats
} from "../controllers/admin.controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";
import { verifyAdmin } from "../middleware/auth.middleware.js";

const router = express.Router();

// Toutes les routes admin nécessitent une authentification et un rôle admin
router.use(verifyToken);
router.use(verifyAdmin);

// Routes pour les utilisateurs
router.get("/users", getAllUsers);
router.get("/users/:id", getUserById);
router.put("/users/:id", updateUser);
router.delete("/users/:id", deleteUser);

// Routes pour les idées
router.get("/ideas", getAllIdeas);
router.get("/ideas/:id", getIdeaById);
router.delete("/ideas/:id", deleteIdea);

// Routes pour les statistiques
router.get("/stats", getStats);

export default router;

