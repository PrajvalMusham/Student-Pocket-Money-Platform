import { useEffect, useState } from "react";
import api from "../services/api.js";

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      const res = await api.get("/api/dashboard");
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load dashboard");
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  return (
    <div className="card">
      <h2>Dashboard</h2>
      {error && <p className="error">{error}</p>}
      {data && (
        <div>
          {data.academicWarning && (
            <p className="warning">{data.academicWarning}</p>
          )}
          <p>Total Earnings: {data.earnings}</p>
          <p>Completed Tasks: {data.completedCount}</p>
          <p>Accepted Tasks: {data.acceptedCount}</p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
