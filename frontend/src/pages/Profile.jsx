import { useEffect, useState } from "react";
import api from "../services/api.js";

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ name: "", skills: "", availability: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadProfile = async () => {
    try {
      const res = await api.get("/api/auth/me");
      setProfile(res.data);
      setForm({
        name: res.data.name || "",
        skills: (res.data.skills || []).join(", "),
        availability: res.data.availability || "normal",
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load profile");
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    try {
      const payload = {
        name: form.name,
        availability: form.availability,
        skills: form.skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      const res = await api.put("/api/auth/me", payload);
      setProfile(res.data);
      setMessage("Profile updated");
    } catch (err) {
      setError(err.response?.data?.message || "Profile update failed");
    }
  };

  const examWeek = profile?.availability === "exam week";

  return (
    <div className="card">
      <h2>Profile</h2>
      {examWeek && (
        <p className="warning">
          Exam week: focus on lighter tasks and avoid heavy workloads.
        </p>
      )}
      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="name"
          placeholder="Full name"
          value={form.name}
          onChange={handleChange}
        />
        <input
          type="text"
          name="skills"
          placeholder="Skills (comma separated)"
          value={form.skills}
          onChange={handleChange}
        />
        <input
          type="text"
          name="availability"
          placeholder="Availability (normal / exam week)"
          value={form.availability}
          onChange={handleChange}
        />
        <button type="submit">Save Profile</button>
      </form>
    </div>
  );
};

export default Profile;
