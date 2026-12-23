import { useState } from "react";
import { getErrorMessage } from "../services/api";

function HabitForm({ onAdd }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Please enter a habit title.");
      return;
    }

    setSubmitting(true);
    try {
      await onAdd(title.trim(), description.trim());
      setTitle("");
      setDescription("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="card habit-form" onSubmit={handleSubmit}>
      <h2>Add a new habit</h2>

      {error && <div className="alert">{error}</div>}

      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Habit title, e.g. Drink water"
        maxLength={60}
      />
      <input
        type="text"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description (optional)"
        maxLength={200}
      />

      <button type="submit" className="btn" disabled={submitting}>
        {submitting ? "Adding..." : "Add habit"}
      </button>
    </form>
  );
}

export default HabitForm;
