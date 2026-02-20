import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api.js";

const ClientDashboard = () => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      const userRes = await api.get("/api/auth/me");
      setUser(userRes.data);

      if (userRes.data.role !== "client") {
        navigate("/dashboard");
      }

      const tasksRes = await api.get("/api/tasks");
      const allTasks = tasksRes.data.tasks || tasksRes.data;
      const clientTasks = allTasks.filter(
        (task) => String(task.createdBy) === String(userRes.data._id)
      );
      setTasks(clientTasks);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCompleteTask = async (id) => {
    try {
      await api.put(`/api/tasks/${id}/complete`);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to complete task");
    }
  };

  return (
    <div>
      <h2>Client Dashboard</h2>
      {error && <p className="error">{error}</p>}
      <button
        type="button"
        onClick={() => navigate("/post")}
        className="btn-primary"
      >
        + Create New Task
      </button>
      <h3>Your Posted Tasks</h3>
      <div className="grid">
        {tasks.length > 0 ? (
          tasks.map((task) => (
            <div key={task._id} className="card">
              <h3>{task.title}</h3>
              <p>{task.description}</p>
              <p>
                <strong>Pay:</strong> {task.pay}
              </p>
              <p>
                <strong>Status:</strong> {task.status}
              </p>
              {task.acceptedBy && (
                <p>
                  <strong>Accepted By:</strong> {task.acceptedBy}
                </p>
              )}
              {task.status === "accepted" && (
                <button
                  type="button"
                  onClick={() => handleCompleteTask(task._id)}
                >
                  Mark Completed
                </button>
              )}
            </div>
          ))
        ) : (
          <p>No tasks posted yet.</p>
        )}
      </div>
    </div>
  );
};

export default ClientDashboard;
