import express from "express";
import { createTask, getTasks, acceptTask, completeTask } from "../controllers/taskController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, createTask);
router.get("/", protect, getTasks);
router.put("/:id/accept", protect, acceptTask);
router.put("/:id/complete", protect, completeTask);

export default router;
