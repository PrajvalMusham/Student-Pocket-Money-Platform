import Task from "../models/Task.js";
import User from "../models/User.js";

export const createTask = async (req, res) => {
  try {
    const { title, description, pay, skillsRequired } = req.body;
    if (!title || !description || !pay) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const task = await Task.create({
      title,
      description,
      pay,
      skillsRequired: Array.isArray(skillsRequired)
        ? skillsRequired
        : String(skillsRequired || "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
      createdBy: req.user._id,
    });

    return res.status(201).json(task);
  } catch (error) {
    return res.status(500).json({ message: "Task creation failed" });
  }
};

export const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    return res.json(tasks);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch tasks" });
  }
};

export const acceptTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }
    if (task.status !== "open") {
      return res.status(400).json({ message: "Task not open" });
    }

    task.status = "accepted";
    task.acceptedBy = req.user._id;
    await task.save();

    return res.json(task);
  } catch (error) {
    return res.status(500).json({ message: "Failed to accept task" });
  }
};

export const completeTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }
    if (task.status !== "accepted") {
      return res.status(400).json({ message: "Task not accepted" });
    }
    if (!task.acceptedBy || String(task.acceptedBy) !== String(req.user._id)) {
      return res.status(403).json({ message: "Not authorized" });
    }

    task.status = "completed";
    await task.save();

    await User.findByIdAndUpdate(req.user._id, {
      $inc: { earnings: task.pay },
    });

    return res.json(task);
  } catch (error) {
    return res.status(500).json({ message: "Failed to complete task" });
  }
};
