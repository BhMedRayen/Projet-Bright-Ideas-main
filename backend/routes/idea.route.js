import express from "express";
import { verifyToken } from "../middleware/auth.middleware.js";
import {
  getIdeas,
  getMyIdeas,
  getExploreIdeas,
  createIdea,
  updateIdea,
  deleteIdea,
  toggleLikeIdea
} from "../controllers/idea.controller.js";

const router = express.Router();

router.use(verifyToken);

router.get("/mine", getMyIdeas);
router.get("/explore", getExploreIdeas);
router.get("/", getIdeas);
router.post("/", createIdea);
router.put("/:id", updateIdea);
router.delete("/:id", deleteIdea);
router.post("/:id/like", toggleLikeIdea);

export default router;
