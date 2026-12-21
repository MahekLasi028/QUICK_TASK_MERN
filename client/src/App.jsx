import { useCallback, useEffect, useMemo, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const filters = ["All tasks", "Pending", "Completed"];

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message || `Request failed (${response.status}).`);
  }
  return response.status === 204 ? null : response.json();
}

function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("All tasks");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setTasks(await request("/tasks"));
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const counts = useMemo(
    () => ({
      total: tasks.length,
      pending: tasks.filter((task) => task.status === "Pending").length,
      completed: tasks.filter((task) => task.status === "Completed").length,
    }),
    [tasks],
  );
  const visibleTasks = tasks.filter(
    (task) => filter === "All tasks" || task.status === filter,
  );

  function resetForm() {
    setTitle("");
    setDescription("");
    setEditingId(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const taskData = { title, description };
      if (editingId) {
        await request(`/tasks/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(taskData),
        });
      } else {
        await request("/tasks", {
          method: "POST",
          body: JSON.stringify(taskData),
        });
      }
      resetForm();
      await loadTasks();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  function startEditing(task) {
    setEditingId(task._id);
    setTitle(task.title);
    setDescription(task.description || "");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function updateStatus(task) {
    setError("");
    try {
      await request(`/tasks/${task._id}`, {
        method: "PUT",
        body: JSON.stringify({
          status: task.status === "Pending" ? "Completed" : "Pending",
        }),
      });
      await loadTasks();
    } catch (updateError) {
      setError(updateError.message);
    }
  }

  async function deleteTask(task) {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    setError("");
    try {
      await request(`/tasks/${task._id}`, { method: "DELETE" });
      if (editingId === task._id) resetForm();
      await loadTasks();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="QuickTask home">
          <span className="brand-mark">q</span>
          <span>quicktask</span>
        </a>
        <span className="topbar-note"><span className="live-dot" /> Your personal workspace</span>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">A LITTLE MORE FOCUS</p>
          <h1>Make room for<br /><span>what matters.</span></h1>
          <p className="hero-copy">Small steps add up. Keep your day clear and your next move close.</p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="sun-shape" />
          <div className="art-note"><span>✦</span><strong>One thing<br />at a time.</strong></div>
          <div className="art-line" />
        </div>
      </section>

      <section className="stats" aria-label="Task summary">
        <article className="stat-card stat-total">
          <span className="stat-icon">▤</span>
          <div><p>Total tasks</p><strong>{counts.total}</strong></div>
          <span className="stat-caption">in your list</span>
        </article>
        <article className="stat-card stat-pending">
          <span className="stat-icon">◷</span>
          <div><p>To do</p><strong>{counts.pending}</strong></div>
          <span className="stat-caption">one step at a time</span>
        </article>
        <article className="stat-card stat-completed">
          <span className="stat-icon">✓</span>
          <div><p>Completed</p><strong>{counts.completed}</strong></div>
          <span className="stat-caption">look at you go</span>
        </article>
      </section>

      <section className="workspace">
        <div className="section-heading">
          <div>
            <p className="eyebrow">YOUR SPACE</p>
            <h2>{editingId ? "A quick update" : "Add a task"}</h2>
          </div>
          {editingId && <button className="text-button" onClick={resetForm}>Cancel editing</button>}
        </div>
        <form className="task-form" onSubmit={handleSubmit}>
          <label className="field-label" htmlFor="task-title">Task name</label>
          <input
            id="task-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="What would you like to get done?"
            maxLength={120}
            required
          />
          <label className="field-label" htmlFor="task-description">A few details <span>(optional)</span></label>
          <textarea
            id="task-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Add a note to help you get started..."
            maxLength={2000}
            rows={3}
          />
          <div className="form-footer">
            <span className="form-hint">You’ve got this. Keep it simple.</span>
            <button className="primary-button" type="submit" disabled={saving}>
              <span>{saving ? "Saving..." : editingId ? "Save changes" : "Add to my list"}</span>
              <span aria-hidden="true">↗</span>
            </button>
          </div>
        </form>

        {error && (
          <div className="alert" role="alert">
            <span>{error}</span>
            <button onClick={loadTasks} aria-label="Retry loading tasks">Try again</button>
          </div>
        )}

        <div className="list-heading">
          <div>
            <p className="eyebrow">THE NEXT SMALL STEPS</p>
            <h2>Your tasks <span className="task-count">{counts.total}</span></h2>
          </div>
          <div className="filters" role="group" aria-label="Filter tasks by status">
            {filters.map((item) => (
              <button
                key={item}
                className={filter === item ? "filter-button active" : "filter-button"}
                onClick={() => setFilter(item)}
                aria-pressed={filter === item}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="message-panel" role="status"><span className="spinner" /> Gathering your tasks...</div>
        ) : visibleTasks.length === 0 ? (
          <div className="empty-panel">
            <div className="empty-icon">{tasks.length === 0 ? "✳" : "☼"}</div>
            <h3>{tasks.length === 0 ? "A fresh page." : `No ${filter.toLowerCase()} tasks.`}</h3>
            <p>{tasks.length === 0 ? "Add one small thing you’d like to make progress on." : "Try another filter or add a new task above."}</p>
          </div>
        ) : (
          <div className="task-list">
            {visibleTasks.map((task) => (
              <article className={`task-card ${task.status === "Completed" ? "is-complete" : ""}`} key={task._id}>
                <button
                  className="check-button"
                  onClick={() => updateStatus(task)}
                  aria-label={task.status === "Pending" ? `Complete ${task.title}` : `Reopen ${task.title}`}
                  title={task.status === "Pending" ? "Mark completed" : "Mark pending"}
                >
                  {task.status === "Completed" && "✓"}
                </button>
                <div className="task-content">
                  <div className="task-title-row">
                    <h3>{task.title}</h3>
                    <span className={`status-pill ${task.status === "Completed" ? "done" : ""}`}>{task.status}</span>
                  </div>
                  {task.description && <p>{task.description}</p>}
                  <span className="task-date">
                    Added {new Date(task.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                  </span>
                </div>
                <div className="task-actions">
                  <button className="icon-button" onClick={() => startEditing(task)} aria-label={`Edit ${task.title}`} title="Edit task">✎</button>
                  <button className="icon-button delete-button" onClick={() => deleteTask(task)} aria-label={`Delete ${task.title}`} title="Delete task">×</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer className="footer"><span>One small step is still a step.</span><span>Made for your everyday ✦</span></footer>
    </main>
  );
}

export default App;
