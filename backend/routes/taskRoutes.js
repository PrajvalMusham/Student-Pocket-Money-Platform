import express from "express";
import { createTask, getTasks, acceptTask, completeTask } from "../controllers/taskController.js";
import protect from "../middleware/authMiddleware.js";
import requireRole from "../middleware/roleMiddleware.js";

const router = express.Router();

// Only clients can create tasks
router.post("/", protect, requireRole(["client"]), createTask);
// All authenticated users can view tasks
router.get("/", protect, getTasks);
// Only students can accept tasks
router.put("/:id/accept", protect, requireRole(["student"]), acceptTask);
// Only clients can complete tasks (mark them as completed)
router.put("/:id/complete", protect, requireRole(["client"]), completeTask);

export default router;
