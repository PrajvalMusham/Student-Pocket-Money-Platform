import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api.js";

const TaskFeed = () => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [hasSkills, setHasSkills] = useState(true);

  const loadData = async () => {
    try {
      const userRes = await api.get("/api/auth/me");
      setUser(userRes.data);

      const tasksRes = await api.get("/api/tasks");
      setTasks(tasksRes.data.tasks || []);
      setHasSkills(tasksRes.data.hasSkills ?? true);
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
      <h2>Available Tasks</h2>
      {examWeek && (
        <p className="warning">
          Exam week: showing only lighter tasks (pay up to 500).
        </p>
      )}
      {error && <p className="error">{error}</p>}

      {!hasSkills && (
        <p className="warning">
          Add skills to your profile to see matching tasks.{" "}
          <button
            type="button"
            onClick={() => navigate("/profile")}
            style={{ background: "none", color: "inherit", border: "none", padding: 0, cursor: "pointer", textDecoration: "underline" }}
          >
            Go to Profile
          </button>
        </p>
      )}

      {hasSkills && visibleTasks.length === 0 && (
        <p className="warning">No tasks match your skills yet.</p>
      )}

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
            {task.status === "accepted" && String(task.acceptedBy) === String(user?._id) && (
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
