import { useState } from "react";
import { getErrorMessage } from "../services/api";

function HabitItem({ habit, onToggle, onDelete, onUpdate }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(habit.title);
  const [description, setDescription] = useState(habit.description);
  const [error, setError] = useState("");

  const handleSave = async () => {
    if (!title.trim()) {
      setError("Title cannot be empty.");
      return;
    }
    try {
      await onUpdate(habit.id, title.trim(), description.trim());
      setError("");
      setEditing(false);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleCancel = () => {
    setTitle(habit.title);
    setDescription(habit.description);
    setError("");
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="card habit-form">
        {error && <div className="alert">{error}</div>}
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={60}
        />
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={200}
        />
        <div className="habit-actions">
          <button className="btn btn-small" onClick={handleSave}>
            Save
          </button>
          <button
            className="btn btn-secondary btn-small"
            onClick={handleCancel}
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card habit-card">
      <div>
        <div className="habit-title">{habit.title}</div>
        {habit.description && <div className="muted">{habit.description}</div>}
        <div className="badges">
          <span className="badge">{habit.currentStreak} day streak</span>
          <span className="badge">Best: {habit.longestStreak}</span>
        </div>
      </div>

      <div className="habit-actions">
        <button
          className={`check-btn ${habit.completedToday ? "done" : ""}`}
          onClick={() => onToggle(habit.id)}
          title={
            habit.completedToday ? "Mark as not done" : "Mark as done today"
          }
        >
          ✓
        </button>
        <button
          className="btn btn-secondary btn-small"
          onClick={() => setEditing(true)}
        >
          Edit
        </button>
        <button
          className="btn btn-danger btn-small"
          onClick={() => onDelete(habit.id)}
        >
          Delete
        </button>
      </div>
    </div>
  );
}

export default HabitItem;
