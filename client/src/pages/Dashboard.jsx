import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api, { getErrorMessage } from "../services/api";
import HabitForm from "../components/HabitForm";
import HabitItem from "../components/HabitItem";

function Dashboard() {
  const { user, logout } = useAuth();
  const [habits, setHabits] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    try {
      const [habitsRes, statsRes] = await Promise.all([
        api.get("/habits"),
        api.get("/habits/stats"),
      ]);
      setHabits(habitsRes.data.habits);
      setStats(statsRes.data.stats);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const addHabit = async (title, description) => {
    await api.post("/habits", { title, description });
    await loadData();
  };

  const updateHabit = async (id, title, description) => {
    await api.put(`/habits/${id}`, { title, description });
    await loadData();
  };

  const toggleHabit = async (id) => {
    try {
      await api.post(`/habits/${id}/toggle`, {});
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const deleteHabit = async (id) => {
    if (!window.confirm("Delete this habit? This cannot be undone.")) return;
    try {
      await api.delete(`/habits/${id}`);
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="container">
      <div className="topbar">
        <h1>Hello, {user.name}</h1>
        <button className="btn btn-secondary" onClick={logout}>
          Log out
        </button>
      </div>

      {error && <div className="alert">{error}</div>}

      {stats && (
        <div className="stats-grid">
          <div className="card stat">
            <div className="stat-number">{stats.totalHabits}</div>
            <div className="muted">Habits</div>
          </div>
          <div className="card stat">
            <div className="stat-number">{stats.completedToday}</div>
            <div className="muted">Done today</div>
          </div>
          <div className="card stat">
            <div className="stat-number">{stats.bestCurrentStreak}</div>
            <div className="muted">Best current streak</div>
          </div>
          <div className="card stat">
            <div className="stat-number">{stats.longestStreakEver}</div>
            <div className="muted">Longest streak ever</div>
          </div>
        </div>
      )}

      <HabitForm onAdd={addHabit} />

      {loading && <p className="center-text">Loading habits...</p>}

      {!loading && habits.length === 0 && (
        <div className="card empty">
          No habits yet. Add your first one above.
        </div>
      )}

      <div className="habit-list">
        {habits.map((habit) => (
          <HabitItem
            key={habit.id}
            habit={habit}
            onToggle={toggleHabit}
            onDelete={deleteHabit}
            onUpdate={updateHabit}
          />
        ))}
      </div>
    </div>
  );
}

export default Dashboard;
