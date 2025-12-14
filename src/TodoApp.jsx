import React, { useEffect, useMemo, useState } from "react";

/*
  TodoApp.jsx — Styled single-file React component
  - Intermediate feature set (Add/Edit/Delete, due date/time, priority, notes)
  - Search, sort, date filter (show tasks for selected date)
  - Progress tracker, localStorage persistence
  - Polished CSS + animations included via a <style> tag inside the component

  Usage: paste into src/TodoApp.jsx and import into App.jsx
*/

const PRIORITY_LEVELS = ["High", "Medium", "Low"];
const STORAGE_KEY = "my_todo_app_tasks_v1";

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
}

function formatDateInput(ts) {
  if (!ts) return "";
  const d = new Date(ts);
  const iso = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString();
  return iso.slice(0, 16);
}

export default function TodoApp() {
  const [tasks, setTasks] = useState([]);
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [editingTask, setEditingTask] = useState(null);
  const [filterDate, setFilterDate] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setTasks(JSON.parse(raw));
    } catch (e) {
      console.error("Failed to load tasks", e);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
      console.error("Failed to save tasks", e);
    }
  }, [tasks]);

  function addTask(task) {
    setTasks((t) => [{ ...task, id: uid(), createdAt: Date.now(), completed: false }, ...t]);
  }

  function updateTask(id, patch) {
    setTasks((list) => list.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }

  function removeTask(id) {
    if (!window.confirm("Delete this task?")) return;
    setTasks((list) => list.filter((t) => t.id !== id));
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const dateOnly = (iso) => {
      if (!iso) return "";
      return new Date(iso).toISOString().slice(0, 10);
    };

    let out = tasks.filter((t) => {
      const matchesText =
        !q ||
        t.title.toLowerCase().includes(q) ||
        (t.notes && t.notes.toLowerCase().includes(q)) ||
        (t.priority && t.priority.toLowerCase().includes(q));

      const matchesDate = !filterDate || (t.due && dateOnly(t.due) === filterDate);

      return matchesText && matchesDate;
    });

    switch (sortBy) {
      case "newest":
        out.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        break;
      case "oldest":
        out.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
        break;
      case "deadline":
        out.sort((a, b) => {
          const da = a.due ? new Date(a.due).getTime() : Infinity;
          const db = b.due ? new Date(b.due).getTime() : Infinity;
          return da - db;
        });
        break;
      case "priority":
        const rank = { High: 0, Medium: 1, Low: 2 };
        out.sort((a, b) => (rank[a.priority] ?? 3) - (rank[b.priority] ?? 3));
        break;
      default:
        break;
    }

    return out;
  }, [tasks, query, sortBy, filterDate]);

  const totals = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    return { total, completed, percent: total ? Math.round((completed / total) * 100) : 0 };
  }, [tasks]);

  return (
    <div className="todo-root">
      {/* Inline CSS so this file is standalone */}
      <style>{`
        :root{
          --bg: #0f172a;
          --card: #0b1220;
          --muted: #9aa4b2;
          --accent: #4f46e5;
          --accent-2: #06b6d4;
          --success: #16a34a;
          --danger: #ef4444;
          --glass: rgba(255,255,255,0.03);
        }
        *{box-sizing:border-box}
        .todo-root{
          min-height:100vh;
          padding:28px 18px;
          background:linear-gradient(180deg,#07102a 0%, #041023 100%);
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial;
          color: #e6eef8;
          display:flex;
          justify-content:center;
        }
        .todo-wrap{
          width:100%;
          max-width:1000px;
        }
        .topbar{
          display:flex;
          justify-content:space-between;
          align-items:center;
          gap:12px;
          margin-bottom:18px;
        }
        h1{font-size:20px;margin:0}

        .controls{display:flex;gap:8px;align-items:center}
        .search-input, .date-input, .select-sort{
          padding:10px 12px;
          border-radius:10px;
          border:none;
          background:var(--glass);
          color:var(--muted);
          min-width:180px;
          outline: none;
        }
        .search-input:focus{box-shadow:0 4px 18px rgba(79,70,229,0.12)}
        .date-input{min-width:140px}
        .select-sort{min-width:160px}

        .main{
          display:grid;
          grid-template-columns: 1fr 320px;
          gap:18px;
        }

        .panel{background:linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01)); padding:14px; border-radius:12px; box-shadow: 0 8px 30px rgba(2,6,23,0.6); border:1px solid rgba(255,255,255,0.03)}

        .form-row{display:flex;gap:8px;margin-top:8px}
        .text-input, .datetime-input, .notes-input{
          width:100%;
          padding:10px 12px;border-radius:8px;border:none;background:#ffffff06;color:#cfe6ff;outline:none
        }
        .notes-input{min-height:74px;resize:vertical}

        .btn{cursor:pointer;padding:9px 12px;border-radius:8px;border:none}
        .btn-primary{background:linear-gradient(90deg,var(--accent),#7c3aed);color:white;box-shadow:0 6px 18px rgba(79,70,229,0.16)}
        .btn-ghost{background:transparent;color:var(--muted);border:1px solid rgba(255,255,255,0.03)}

        .task-list{margin-top:12px;display:flex;flex-direction:column;gap:10px}

        .task-item{
          display:flex;align-items:flex-start;gap:12px;padding:12px;border-radius:10px;background:linear-gradient(180deg,#071228 0%, #071430 100%);border:1px solid rgba(255,255,255,0.02);transform-origin:left top;
          animation:fadeInUp .28s ease both;
        }
        @keyframes fadeInUp{from{opacity:0;transform:translateY(8px) scale(.995)}to{opacity:1;transform:none}}

        .task-left{display:flex;gap:10px;align-items:flex-start;flex:1}
        .task-checkbox{width:18px;height:18px;border-radius:6px;border:1px solid rgba(255,255,255,0.06);display:inline-flex;align-items:center;justify-content:center;cursor:pointer}
        .task-checkbox.checked{background:linear-gradient(90deg,var(--accent-2),var(--accent));box-shadow:0 6px 18px rgba(6,182,212,0.08);border:none}
        .task-title{font-weight:600;color:#e6f0ff}
        .task-meta{color:var(--muted);font-size:13px;margin-top:6px}

        .task-actions{display:flex;gap:8px}
        .icon-btn{background:transparent;border:none;color:var(--muted);cursor:pointer;padding:6px;border-radius:8px}
        .icon-btn:hover{background:rgba(255,255,255,0.02);color:#fff}

        .priority-pill{padding:4px 8px;border-radius:999px;font-size:12px}
        .p-high{background:rgba(239,68,68,0.12);color:#ffb4b4}
        .p-medium{background:rgba(250,204,21,0.08);color:#ffe7a1}
        .p-low{background:rgba(34,197,94,0.06);color:#b7ffd6}

        .progress-wrap{margin-bottom:8px}
        .progress-bar{height:12px;background:#ffffff08;border-radius:999px;overflow:hidden}
        .progress-fill{height:100%;width:0%;background:linear-gradient(90deg,var(--accent),var(--accent-2));border-radius:999px;transition:width .6s cubic-bezier(.2,.9,.3,1)}
        .totals{color:var(--muted);font-size:13px}

        .quick-filters{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}

        .empty{padding:18px;border-radius:8px;background:linear-gradient(180deg,#041223,#021025);text-align:center;color:var(--muted)}

        /* small screens */
        @media (max-width:840px){
          .main{grid-template-columns:1fr}
        }

      `}</style>

      <div className="todo-wrap">
        <div className="topbar">
          <h1>To‑Do (Intermediate) — Styled</h1>

          <div className="controls">
            <input
              className="search-input"
              placeholder="Search tasks or notes..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />

            <input
              className="date-input"
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
            />

            <select className="select-sort" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="deadline">By deadline</option>
              <option value="priority">By priority</option>
            </select>
          </div>
        </div>

        <div className="main">
          <div className="panel">
            <TaskForm
              onSubmit={(task) => {
                if (editingTask) {
                  updateTask(editingTask.id, { ...task });
                  setEditingTask(null);
                } else {
                  addTask(task);
                }
              }}
              editingTask={editingTask}
              cancelEdit={() => setEditingTask(null)}
            />

            <div className="task-list">
              {filtered.length === 0 ? (
                <div className="empty">No tasks — add one or clear filters</div>
              ) : (
                filtered.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggle={() => updateTask(task.id, { completed: !task.completed })}
                    onEdit={() => setEditingTask(task)}
                    onDelete={() => removeTask(task.id)}
                  />
                ))
              )}
            </div>
          </div>

          <div className="panel">
            <div className="progress-wrap">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <strong>{totals.completed} / {totals.total}</strong>
                  <div className="totals">completed</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 18, fontWeight: 700 }}>{totals.percent}%</div>
                  <div className="totals">progress</div>
                </div>
              </div>

              <div style={{ marginTop: 12 }} className="progress-bar">
                <div className="progress-fill" style={{ width: `${totals.percent}%` }} />
              </div>
            </div>

            <div className="quick-filters">
              <button
                className="btn btn-ghost"
                onClick={() => {
                  setQuery("");
                  setSortBy("newest");
                  setFilterDate("");
                }}
              >
                Show all
              </button>

              <button
                className="btn btn-ghost"
                onClick={() => {
                  setQuery("");
                  setSortBy("deadline");
                  setFilterDate("");
                }}
              >
                By deadline
              </button>

              <button
                className="btn btn-ghost"
                onClick={() => {
                  setQuery("");
                  setSortBy("priority");
                  setFilterDate("");
                }}
              >
                By priority
              </button>

              <button
                className="btn btn-ghost"
                onClick={() => {
                  setFilterDate(new Date().toISOString().slice(0, 10));
                }}
              >
                Today
              </button>
            </div>

            <div style={{ marginTop: 16, color: "var(--muted)", fontSize: 13 }}>
              Tip: pick a date above to show tasks due that day.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TaskForm({ onSubmit, editingTask, cancelEdit }) {
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title || "");
      setDue(formatDateInput(editingTask.due));
      setPriority(editingTask.priority || "Medium");
      setNotes(editingTask.notes || "");
    } else {
      setTitle("");
      setDue("");
      setPriority("Medium");
      setNotes("");
    }
  }, [editingTask]);

  function submit(e) {
    e.preventDefault();
    if (!title.trim()) {
      window.alert("Please add a title.");
      return;
    }
    const payload = {
      title: title.trim(),
      due: due ? new Date(due).toISOString() : null,
      priority,
      notes: notes.trim() || "",
    };
    onSubmit(payload);
    if (!editingTask) {
      setTitle("");
      setDue("");
      setPriority("Medium");
      setNotes("");
    }
  }

  return (
    <form onSubmit={submit} style={{ marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h3 style={{ margin: 0 }}>{editingTask ? "Edit Task" : "Add Task"}</h3>
        {editingTask ? (
          <button type="button" className="btn btn-ghost" onClick={cancelEdit}>
            Cancel
          </button>
        ) : null}
      </div>

      <div style={{ marginTop: 10 }}>
        <input
          className="text-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Task title (required)"
        />

        <div className="form-row">
          <input className="datetime-input" type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} />

          <select className="text-input" value={priority} onChange={(e) => setPriority(e.target.value)} style={{ maxWidth: 140 }}>
            {PRIORITY_LEVELS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <textarea className="notes-input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notes (optional)" />

        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <button className="btn btn-primary" type="submit">
            {editingTask ? "Save" : "Add"}
          </button>
          {!editingTask ? (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setTitle("");
                setDue("");
                setPriority("Medium");
                setNotes("");
              }}
            >
              Clear
            </button>
          ) : null}
        </div>
      </div>
    </form>
  );
}

function TaskItem({ task, onToggle, onEdit, onDelete }) {
  const isOverdue = task.due ? new Date(task.due).getTime() < Date.now() && !task.completed : false;

  return (
    <div className="task-item">
      <div className="task-left">
        <div
          className={"task-checkbox " + (task.completed ? "checked" : "")}
          onClick={onToggle}
          title={task.completed ? "Mark as not completed" : "Mark as completed"}
        >
          {task.completed ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 6L9 17l-5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : null}
        </div>

        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div className="task-title" style={{ textDecoration: task.completed ? "line-through" : "none" }}>{task.title}</div>

            <div style={{ marginLeft: "auto", display: "flex", gap: 8, alignItems: "center" }}>
              <div className={"priority-pill " + (task.priority === "High" ? "p-high" : task.priority === "Medium" ? "p-medium" : "p-low")}>{task.priority}</div>
              {task.due ? (
                <div style={{ color: isOverdue ? "#ffb4b4" : "var(--muted)", fontSize: 13 }}>
                  {new Date(task.due).toLocaleString()} {isOverdue ? "• overdue" : ""}
                </div>
              ) : null}
            </div>
          </div>

          {task.notes ? <div className="task-meta">{task.notes}</div> : null}
        </div>
      </div>

      <div className="task-actions">
        <button className="icon-btn" onClick={onEdit} title="Edit">
          ✏️
        </button>
        <button className="icon-btn" onClick={onDelete} title="Delete">
          🗑️
        </button>
      </div>
    </div>
  );
}
