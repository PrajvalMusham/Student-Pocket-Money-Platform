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
    const userSkills = req.user.skills || [];
    const allTasks = await Task.find().sort({ createdAt: -1 });

    // Filter tasks based on skill match
    const matchedTasks = allTasks.filter((task) => {
      const taskSkills = task.skillsRequired || [];
      // Show task only if at least one skill matches
      return taskSkills.some((skill) => userSkills.includes(skill));
    });

    return res.json({
      hasSkills: userSkills.length > 0,
      userSkills,
      tasks: matchedTasks,
      matchCount: matchedTasks.length,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch tasks" });
  }
};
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
    // Client (creator) can mark task complete
    if (!task.createdBy || String(task.createdBy) !== String(req.user._id)) {
      return res.status(403).json({ message: "Not authorized" });
    }

    task.status = "completed";
    await task.save();

    // Award earnings to student who accepted the task
    await User.findByIdAndUpdate(task.acceptedBy, {
      $inc: { earnings: task.pay },
    });

    return res.json(task);
  } catch (error) {
    return res.status(500).json({ message: "Failed to complete task" });
  }
};
