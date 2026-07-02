"use client";

import { useState } from "react";
import Link from "next/link";

const API_ENDPOINTS = [
  {
    category: "Authentication",
    method: "POST",
    path: "/api/v1/auth/register",
    description: "Register a new user account. Returns user metadata and JWT token.",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "John Doe", email: "john@example.com", password: "password123", role: "user" }, null, 2),
    responses: {
      201: { success: true, message: "User registered successfully", token: "eyJhbGc...", user: { id: "...", name: "John Doe", email: "john@example.com", role: "user" } },
      400: { success: false, message: "Email is already registered" }
    }
  },
  {
    category: "Authentication",
    method: "POST",
    path: "/api/v1/auth/login",
    description: "Authenticate user email and password. Returns JWT token.",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "john@example.com", password: "password123" }, null, 2),
    responses: {
      200: { success: true, message: "Logged in successfully", token: "eyJhbGc...", user: { id: "...", name: "John Doe", email: "john@example.com", role: "user" } },
      401: { success: false, message: "Invalid email or password" }
    }
  },
  {
    category: "Authentication",
    method: "GET",
    path: "/api/v1/auth/me",
    description: "Get current user profile matching the authorization token header.",
    headers: { Authorization: "Bearer <token>" },
    body: null,
    responses: {
      200: { success: true, user: { id: "...", name: "John Doe", email: "john@example.com", role: "user" } },
      401: { success: false, message: "Unauthorized" }
    }
  },
  {
    category: "Authentication",
    method: "POST",
    path: "/api/v1/auth/logout",
    description: "Logs out the user and clears cookie authentication tokens.",
    headers: {},
    body: null,
    responses: {
      200: { success: true, message: "Logged out successfully" }
    }
  },
  {
    category: "Tasks CRUD",
    method: "GET",
    path: "/api/v1/tasks",
    description: "Get all tasks. Regular users get their own/assigned tasks. Admins get all tasks.",
    headers: { Authorization: "Bearer <token>" },
    body: null,
    responses: {
      200: { success: true, tasks: [{ _id: "...", title: "Task 1", status: "pending", assignedTo: { name: "John Doe", email: "john@example.com" }, createdBy: { name: "Admin" } }] },
      401: { success: false, message: "Unauthorized" }
    }
  },
  {
    category: "Tasks CRUD",
    method: "POST",
    path: "/api/v1/tasks",
    description: "Create a new task. Regular users create tasks for themselves. Admins can assign tasks to any user ID.",
    headers: { Authorization: "Bearer <token>", "Content-Type": "application/json" },
    body: JSON.stringify({ title: "Build Premium UI", description: "Design a dark glassmorphic dashboard", status: "in-progress", priority: "high", assignedTo: "user_mongodb_id_here" }, null, 2),
    responses: {
      201: { success: true, message: "Task created successfully", task: { _id: "...", title: "Build Premium UI", status: "in-progress", priority: "high" } },
      400: { success: false, errors: { title: { _errors: ["Title is required"] } } },
      401: { success: false, message: "Unauthorized" }
    }
  },
  {
    category: "Tasks CRUD",
    method: "GET",
    path: "/api/v1/tasks/{id}",
    description: "Fetch single task details by ID. Restricted to owner/assignee unless requester is Admin.",
    headers: { Authorization: "Bearer <token>" },
    body: null,
    responses: {
      200: { success: true, task: { _id: "...", title: "Task Details", status: "pending" } },
      403: { success: false, message: "Forbidden" },
      404: { success: false, message: "Task not found" }
    }
  },
  {
    category: "Tasks CRUD",
    method: "PUT",
    path: "/api/v1/tasks/{id}",
    description: "Update task fields. Restricted to owner/assignee unless requester is Admin. Non-admins cannot reassign task ownership.",
    headers: { Authorization: "Bearer <token>", "Content-Type": "application/json" },
    body: JSON.stringify({ status: "completed", priority: "high" }, null, 2),
    responses: {
      200: { success: true, message: "Task updated successfully", task: { _id: "...", status: "completed" } },
      403: { success: false, message: "Forbidden" }
    }
  },
  {
    category: "Tasks CRUD",
    method: "DELETE",
    path: "/api/v1/tasks/{id}",
    description: "Delete task by ID. Restricted to owner/assignee unless requester is Admin.",
    headers: { Authorization: "Bearer <token>" },
    body: null,
    responses: {
      200: { success: true, message: "Task deleted successfully" },
      403: { success: false, message: "Forbidden" }
    }
  },
  {
    category: "Admin Portal",
    method: "GET",
    path: "/api/v1/users",
    description: "Fetch all registered users. Access is strictly restricted to Admins.",
    headers: { Authorization: "Bearer <token>" },
    body: null,
    responses: {
      200: { success: true, users: [{ _id: "...", name: "John Doe", email: "john@example.com", role: "user" }] },
      403: { success: false, message: "Forbidden: Admin access required" }
    }
  }
];

export default function ApiDocs() {
  const [selectedCategory, setSelectedCategory] = useState("Authentication");
  const [selectedEndpoint, setSelectedEndpoint] = useState(API_ENDPOINTS[0]);
  const [token, setToken] = useState("");
  const [customBody, setCustomBody] = useState("");
  const [responseOutput, setResponseOutput] = useState(null);
  const [loading, setLoading] = useState(false);

  const categories = ["Authentication", "Tasks CRUD", "Admin Portal"];

  const filteredEndpoints = API_ENDPOINTS.filter(
    (ep) => ep.category === selectedCategory
  );

  const handleSelectEndpoint = (ep) => {
    setSelectedEndpoint(ep);
    setCustomBody(ep.body || "");
    setResponseOutput(null);
  };

  const handleTryItOut = async () => {
    setLoading(true);
    setResponseOutput(null);

    let finalPath = selectedEndpoint.path;
    if (finalPath.includes("{id}")) {
      const id = prompt("Please enter the Task ID to test:");
      if (!id) {
        setLoading(false);
        return;
      }
      finalPath = finalPath.replace("{id}", id);
    }

    const headers = {};
    if (selectedEndpoint.headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    try {
      const options = {
        method: selectedEndpoint.method,
        headers,
      };

      if (selectedEndpoint.method !== "GET" && customBody) {
        options.body = customBody;
      }

      const res = await fetch(finalPath, options);
      const data = await res.json();
      setResponseOutput({
        status: res.status,
        statusText: res.statusText,
        data,
      });
    } catch (err) {
      setResponseOutput({
        error: err.message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 font-sans">
      {/* Navbar */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="h-8 w-8 rounded-lg bg-teal-500 flex items-center justify-center font-bold text-slate-950">
              PT
            </span>
            <span className="font-semibold text-lg tracking-wide text-teal-400">
              PrimeTrade.ai API Portal
            </span>
          </div>
          <div className="flex space-x-4">
            <Link
              href="/"
              className="text-sm text-slate-300 hover:text-white px-3 py-2 rounded-md hover:bg-slate-800 transition"
            >
              Home
            </Link>
            <Link
              href="/dashboard"
              className="text-sm bg-teal-500 hover:bg-teal-400 text-slate-950 font-medium px-4 py-2 rounded-md transition"
            >
              Go to App Dashboard
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-teal-500/10 via-indigo-500/5 to-slate-950 border-b border-slate-900 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-extrabold text-white sm:text-4xl">
            API Documentation & Interactive Tester
          </h1>
          <p className="mt-2 text-slate-400 max-w-2xl text-sm sm:text-base">
            Detailed definitions of the authentication, CRUD, and role management routes. 
            Paste your JWT token to perform requests directly from the browser Console below.
          </p>
        </div>
      </div>

      {/* Main Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-8">
        {/* Sidebar categories & endpoints */}
        <aside className="w-full lg:w-64 flex-shrink-0 space-y-6">
          <div>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              API Versions
            </h3>
            <div className="px-3 py-2 rounded-md bg-slate-900 border border-slate-800 text-xs text-teal-400 font-mono">
              v1 (Stable) - App Router
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              Categories
            </h3>
            <div className="flex flex-row lg:flex-col overflow-x-auto lg:overflow-x-visible gap-2 pb-2 lg:pb-0">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setSelectedCategory(cat);
                    const list = API_ENDPOINTS.filter((ep) => ep.category === cat);
                    if (list.length > 0) handleSelectEndpoint(list[0]);
                  }}
                  className={`px-4 py-2 text-left rounded-lg text-sm font-medium transition whitespace-nowrap ${
                    selectedCategory === cat
                      ? "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                      : "text-slate-400 hover:bg-slate-900 hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              Endpoints
            </h3>
            <div className="space-y-1">
              {filteredEndpoints.map((ep, idx) => {
                const getMethodColor = (m) => {
                  if (m === "GET") return "text-blue-400 bg-blue-500/10 border-blue-500/20";
                  if (m === "POST") return "text-green-400 bg-green-500/10 border-green-500/20";
                  if (m === "PUT") return "text-amber-400 bg-amber-500/10 border-amber-500/20";
                  return "text-red-400 bg-red-500/10 border-red-500/20";
                };

                return (
                  <button
                    key={idx}
                    onClick={() => handleSelectEndpoint(ep)}
                    className={`w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-left text-xs font-medium border transition ${
                      selectedEndpoint.path === ep.path && selectedEndpoint.method === ep.method
                        ? "bg-slate-900 border-slate-700 text-white"
                        : "border-transparent text-slate-400 hover:bg-slate-900/50 hover:text-slate-200"
                    }`}
                  >
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${getMethodColor(
                        ep.method
                      )}`}
                    >
                      {ep.method}
                    </span>
                    <span className="font-mono truncate">{ep.path}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Endpoint Documentation details */}
        <section className="flex-1 min-w-0 space-y-6">
          {/* Selected Endpoint Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span
                className={`px-3 py-1 rounded-md text-xs font-bold border ${
                  selectedEndpoint.method === "GET"
                    ? "text-blue-400 bg-blue-500/10 border-blue-500/20"
                    : selectedEndpoint.method === "POST"
                    ? "text-green-400 bg-green-500/10 border-green-500/20"
                    : selectedEndpoint.method === "PUT"
                    ? "text-amber-400 bg-amber-500/10 border-amber-500/20"
                    : "text-red-400 bg-red-500/10 border-red-500/20"
                }`}
              >
                {selectedEndpoint.method}
              </span>
              <span className="font-mono text-base sm:text-lg text-white font-semibold">
                {selectedEndpoint.path}
              </span>
            </div>

            <p className="text-slate-300 text-sm mb-6">
              {selectedEndpoint.description}
            </p>

            {/* Auth / Header Details */}
            <div className="mb-6">
              <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Headers
              </h4>
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 font-mono text-xs text-slate-300">
                {Object.keys(selectedEndpoint.headers).length > 0 ? (
                  Object.entries(selectedEndpoint.headers).map(([key, val]) => (
                    <div key={key}>
                      <span className="text-teal-400">{key}:</span> {val}
                    </div>
                  ))
                ) : (
                  <span className="text-slate-500">None required</span>
                )}
              </div>
            </div>

            {/* Body schema */}
            {selectedEndpoint.body && (
              <div className="mb-6">
                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Request Payload (JSON)
                </h4>
                <pre className="bg-slate-950 p-4 rounded-lg border border-slate-800 text-xs text-slate-300 font-mono overflow-x-auto">
                  {selectedEndpoint.body}
                </pre>
              </div>
            )}

            {/* Expected Responses */}
            <div>
              <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                Expected Responses
              </h4>
              <div className="space-y-4">
                {Object.entries(selectedEndpoint.responses).map(([code, schema]) => (
                  <div key={code} className="border border-slate-800 rounded-lg overflow-hidden">
                    <div className="bg-slate-950/60 px-4 py-2 border-b border-slate-800 flex items-center space-x-2 text-xs">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          code.startsWith("2") ? "bg-green-500" : "bg-red-500"
                        }`}
                      />
                      <span className="font-bold text-slate-200">Status {code}</span>
                    </div>
                    <pre className="p-4 bg-slate-950 text-xs text-slate-400 font-mono overflow-x-auto">
                      {JSON.stringify(schema, null, 2)}
                    </pre>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Tester Console */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center space-x-2">
              <span className="h-2 w-2 rounded-full bg-teal-400 animate-pulse" />
              <span>Interactive API Console Tester</span>
            </h3>
            <p className="text-xs text-slate-400">
              Run real API operations. Specify your Bearer Token to access routes requiring authorization.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  Authorization Bearer Token
                </label>
                <input
                  type="text"
                  placeholder="Paste JWT string (without Bearer prefix)"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-teal-400 focus:outline-none focus:border-teal-500 font-mono"
                />
              </div>
              {selectedEndpoint.method !== "GET" && selectedEndpoint.body && (
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">
                    Payload Body Editor (JSON)
                  </label>
                  <textarea
                    rows={3}
                    value={customBody}
                    onChange={(e) => setCustomBody(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-teal-500 font-mono"
                  />
                </div>
              )}
            </div>

            <div className="pt-2">
              <button
                onClick={handleTryItOut}
                disabled={loading}
                className="w-full sm:w-auto bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold px-6 py-2.5 rounded-lg text-xs tracking-wider uppercase transition shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Sending..." : "Test Endpoint"}
              </button>
            </div>

            {/* Test Results Output */}
            {responseOutput && (
              <div className="mt-4 border border-slate-800 rounded-lg overflow-hidden animate-fadeIn">
                <div className="bg-slate-950 px-4 py-2.5 border-b border-slate-800 flex justify-between items-center">
                  <span className="text-xs font-semibold text-slate-400">Response output</span>
                  {responseOutput.status && (
                    <span
                      className={`text-xs font-bold font-mono px-2 py-0.5 rounded ${
                        responseOutput.status < 300
                          ? "bg-green-500/10 text-green-400"
                          : "bg-red-500/10 text-red-400"
                      }`}
                    >
                      HTTP {responseOutput.status} {responseOutput.statusText}
                    </span>
                  )}
                </div>
                <pre className="p-4 bg-slate-950/80 text-xs font-mono text-slate-300 overflow-x-auto max-h-96">
                  {JSON.stringify(responseOutput.data || responseOutput, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
