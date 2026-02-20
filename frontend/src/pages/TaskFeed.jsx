import { useEffect, useState } from "react";
import api from "../services/api.js";

const TaskFeed = () => {
  const [tasks, setTasks] = useState([]);
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      const [tasksRes, userRes] = await Promise.all([
        api.get("/api/tasks"),
        api.get("/api/auth/me"),
      ]);
      setUser(userRes.data);
      setTasks(tasksRes.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load tasks");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAccept = async (id) => {
    try {
      await api.put(`/api/tasks/${id}/accept`);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to accept task");
    }
  };

  const handleComplete = async (id) => {
    try {
      await api.put(`/api/tasks/${id}/complete`);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to complete task");
    }
  };

  const examWeek = user?.availability === "exam week";
  const visibleTasks = examWeek
    ? tasks.filter((task) => task.pay <= 500)
    : tasks;

  return (
    <div>
      <h2>Task Feed</h2>
      {examWeek && (
        <p className="warning">
          Exam week: showing only lighter tasks (pay up to 500).
        </p>
      )}
      {error && <p className="error">{error}</p>}
      <div className="grid">
        {visibleTasks.map((task) => (
          <div key={task._id} className="card">
            <h3>{task.title}</h3>
            <p>{task.description}</p>
            <p>
              Pay: <strong>{task.pay}</strong>
            </p>
            <p>Status: {task.status}</p>
            <p>Skills: {(task.skillsRequired || []).join(", ")}</p>
            {task.status === "open" && (
              <button type="button" onClick={() => handleAccept(task._id)}>
                Accept Task
              </button>
            )}
            {task.status === "accepted" && (
              <button type="button" onClick={() => handleComplete(task._id)}>
                Mark Completed
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default TaskFeed;
