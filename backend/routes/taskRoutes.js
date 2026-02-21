import express from "express";
import { createTask, getTasks, getTaskById, updateTask, acceptTask, completeTask, cancelTask } from "../controllers/taskController.js";
import protect from "../middleware/authMiddleware.js";
import requireRole from "../middleware/roleMiddleware.js";

const router = express.Router();

// Only clients can create tasks
router.post("/", protect, requireRole(["client"]), createTask);

// All authenticated users can view all tasks (list)
router.get("/", protect, getTasks);

// Specific task action routes BEFORE generic :id routes
router.put("/:id/accept", protect, requireRole(["student"]), acceptTask);
router.put("/:id/cancel", protect, requireRole(["student"]), cancelTask);
router.put("/:id/complete", protect, requireRole(["client"]), completeTask);

// Generic :id routes (after specific ones)
router.get("/:id", protect, getTaskById);
router.put("/:id", protect, requireRole(["client"]), updateTask);

export default router;
