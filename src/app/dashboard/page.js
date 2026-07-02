"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [usersList, setUsersList] = useState([]); // Only loaded for admins
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Create Task Form State
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [assignedTo, setAssignedTo] = useState("");

  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    // Load initial data
    const initData = async () => {
      try {
        setLoading(true);
        // Get profile
        const profileRes = await fetch("/api/v1/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!profileRes.ok) {
          throw new Error("Session expired. Please log in again.");
        }

        const profileData = await profileRes.json();
        setUser(profileData.user);

        // Fetch Tasks
        const tasksRes = await fetch("/api/v1/tasks", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const tasksData = await tasksRes.json();
        setTasks(tasksData.tasks || []);

        // If Admin, fetch users list for assigning tasks
        if (profileData.user.role === "admin") {
          const usersRes = await fetch("/api/v1/users", {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (usersRes.ok) {
            const usersData = await usersRes.json();
            setUsersList(usersData.users || []);
          }
        }
      } catch (err) {
        setError(err.message);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;";
        setTimeout(() => router.push("/login"), 2000);
      } finally {
        setLoading(false);
      }
    };

    initData();
  }, [router]);

  const handleLogout = async () => {
    try {
      await fetch("/api/v1/auth/logout", { method: "POST" });
    } catch (e) {
      // Ignore
    }
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;";
    router.push("/login");
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    const token = localStorage.getItem("token");

    try {
      const payload = {
        title,
        description,
        priority,
      };

      if (user.role === "admin" && assignedTo) {
        payload.assignedTo = assignedTo;
      }

      const res = await fetch("/api/v1/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to create task");
      }

      setTasks([data.task, ...tasks]);
      setSuccess("Task created successfully!");
      setShowModal(false);

      // Reset form
      setTitle("");
      setDescription("");
      setPriority("medium");
      setAssignedTo("");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleStatusChange = async (taskId, currentStatus) => {
    const token = localStorage.getItem("token");
    // Toggle sequence: pending -> in-progress -> completed -> pending
    let nextStatus = "pending";
    if (currentStatus === "pending") nextStatus = "in-progress";
    else if (currentStatus === "in-progress") nextStatus = "completed";

    try {
      const res = await fetch(`/api/v1/tasks/${taskId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to update status");
      }

      setTasks(tasks.map((t) => (t._id === taskId ? data.task : t)));
      setSuccess("Task status updated!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.message);
      setTimeout(() => setError(""), 4000);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!confirm("Are you sure you want to delete this task?")) return;
    setError("");
    setSuccess("");
    const token = localStorage.getItem("token");

    try {
      const res = await fetch(`/api/v1/tasks/${taskId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to delete task");
      }

      setTasks(tasks.filter((t) => t._id !== taskId));
      setSuccess("Task deleted successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.message);
      setTimeout(() => setError(""), 4000);
    }
  };

  // Stats calculators
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === "completed").length;
  const pendingTasks = tasks.filter((t) => t.status === "pending").length;
  const inProgressTasks = tasks.filter((t) => t.status === "in-progress").length;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-300">
        <div className="h-10 w-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-medium tracking-wide">Syncing account sessions...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Navbar */}
      <header className="border-b border-slate-900 bg-slate-900/60 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="h-8 w-8 rounded-lg bg-teal-500 flex items-center justify-center font-bold text-slate-950">
              PT
            </span>
            <span className="font-semibold text-lg tracking-wide text-teal-400">
              PrimeTrade.ai Workspace
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <Link
              href="/api-docs"
              className="text-xs font-semibold text-teal-400 border border-teal-500/30 hover:border-teal-400 bg-teal-500/5 px-3 py-2 rounded-lg transition"
            >
              API Swagger Spec
            </Link>
            <div className="text-right hidden sm:block">
              <p className="text-xs text-white font-medium">{user?.name}</p>
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                Role: {user?.role}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-3.5 py-2 rounded-lg transition font-medium"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main dashboard body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Banner notification messages */}
        {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium animate-fadeIn">
            {error}
          </div>
        )}
        {success && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium animate-fadeIn">
            {success}
          </div>
        )}

        {/* Stats Section */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900 border border-slate-900/60 p-5 rounded-xl">
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total Tasks</p>
            <p className="text-3xl font-extrabold text-white mt-1">{totalTasks}</p>
          </div>
          <div className="bg-slate-900 border border-slate-900/60 p-5 rounded-xl">
            <p className="text-xs text-emerald-400 font-semibold uppercase tracking-wider">Completed</p>
            <p className="text-3xl font-extrabold text-emerald-400 mt-1">{completedTasks}</p>
          </div>
          <div className="bg-slate-900 border border-slate-900/60 p-5 rounded-xl">
            <p className="text-xs text-amber-400 font-semibold uppercase tracking-wider">In Progress</p>
            <p className="text-3xl font-extrabold text-amber-400 mt-1">{inProgressTasks}</p>
          </div>
          <div className="bg-slate-900 border border-slate-900/60 p-5 rounded-xl">
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Pending</p>
            <p className="text-3xl font-extrabold text-slate-300 mt-1">{pendingTasks}</p>
          </div>
        </section>

        {/* Action Panel & Task Grid */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">Your Assigned Tasks</h2>
              <p className="text-xs text-slate-400">
                {user?.role === "admin"
                  ? "Admin View: Listing all tasks across all users."
                  : "Scope View: Showing your personal tasks."}
              </p>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="bg-teal-500 hover:bg-teal-400 text-slate-950 px-4 py-2.5 rounded-lg text-sm font-semibold tracking-wide transition shadow-lg"
            >
              + Create New Task
            </button>
          </div>

          {/* Task cards listing */}
          {tasks.length === 0 ? (
            <div className="bg-slate-900/40 border border-dashed border-slate-800 rounded-xl p-10 text-center">
              <p className="text-sm text-slate-500">No tasks created yet.</p>
              <button
                onClick={() => setShowModal(true)}
                className="mt-3 text-xs text-teal-400 hover:underline font-semibold"
              >
                Create your first task now &rarr;
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tasks.map((task) => {
                const getPriorityClass = (p) => {
                  if (p === "high") return "bg-red-500/10 text-red-400 border border-red-500/20";
                  if (p === "medium") return "bg-amber-500/10 text-amber-400 border border-amber-500/20";
                  return "bg-slate-800 text-slate-400 border border-slate-800";
                };

                const getStatusClass = (s) => {
                  if (s === "completed") return "bg-emerald-500/10 text-emerald-400 border border-emerald-500/25";
                  if (s === "in-progress") return "bg-amber-500/10 text-amber-400 border border-amber-500/25";
                  return "bg-slate-950 text-slate-500 border border-slate-900";
                };

                return (
                  <div
                    key={task._id}
                    className="bg-slate-900 border border-slate-800/80 rounded-xl p-6 flex flex-col justify-between hover:border-slate-700 transition duration-200"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${getPriorityClass(task.priority)}`}>
                          {task.priority} Priority
                        </span>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleStatusChange(task._id, task.status)}
                            className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider cursor-pointer hover:opacity-80 transition ${getStatusClass(
                              task.status
                            )}`}
                            title="Click to cycle status"
                          >
                            {task.status}
                          </button>
                        </div>
                      </div>

                      <h3 className="text-base font-bold text-white mb-1.5 leading-snug">
                        {task.title}
                      </h3>
                      <p className="text-xs text-slate-400 line-clamp-3 mb-4">
                        {task.description || <span className="italic text-slate-600">No description provided</span>}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
                      <div>
                        <p>Assigned: <span className="text-slate-300 font-medium">{task.assignedTo?.name || "Unassigned"}</span></p>
                        {task.createdBy && task.createdBy._id !== task.assignedTo?._id && (
                          <p className="mt-0.5">Assigned by: <span className="text-slate-400 font-medium">{task.createdBy.name}</span></p>
                        )}
                      </div>
                      <button
                        onClick={() => handleDeleteTask(task._id)}
                        className="text-red-400 hover:text-red-300 font-semibold p-1 hover:bg-red-500/10 rounded transition"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Creation Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-lg p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-white">Create New Task</h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white text-lg font-semibold"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  Task Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Task title (e.g. Set up JWT validation)"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the objective of this task..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                {user?.role === "admin" && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                      Assign To User
                    </label>
                    <select
                      value={assignedTo}
                      onChange={(e) => setAssignedTo(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-500"
                    >
                      <option value="">Myself ({user.name})</option>
                      {usersList
                        .filter((u) => u._id !== user.id)
                        .map((u) => (
                          <option key={u._id} value={u._id}>
                            {u.name} ({u.role})
                          </option>
                        ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-lg text-sm font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-teal-500 hover:bg-teal-400 text-slate-950 px-5 py-2 rounded-lg text-sm font-semibold transition"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
