import { useState } from "react";
import api from "../services/api.js";

const PostTask = () => {
  const [form, setForm] = useState({
    title: "",
    description: "",
    pay: "",
    skillsRequired: "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    try {
      const payload = {
        ...form,
        pay: Number(form.pay),
        skillsRequired: form.skillsRequired
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      await api.post("/api/tasks", payload);
      setMessage("Task posted successfully");
      setForm({ title: "", description: "", pay: "", skillsRequired: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to post task");
    }
  };

  return (
    <div className="card">
      <h2>Post a Task</h2>
      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="title"
          placeholder="Task title"
          value={form.title}
          onChange={handleChange}
          required
        />
        <textarea
          name="description"
          placeholder="Task description"
          value={form.description}
          onChange={handleChange}
          required
        />
        <input
          type="number"
          name="pay"
          placeholder="Pay"
          value={form.pay}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="skillsRequired"
          placeholder="Skills (comma separated)"
          value={form.skillsRequired}
          onChange={handleChange}
        />
        <button type="submit">Post Task</button>
      </form>
    </div>
  );
};

export default PostTask;
