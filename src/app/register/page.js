"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    setLoading(true);

    try {
      const res = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, password, role }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.errors) {
          // Flatten field errors from Zod structure
          const formatted = {};
          Object.entries(data.errors).forEach(([field, value]) => {
            if (value._errors && value._errors.length > 0) {
              formatted[field] = value._errors[0];
            }
          });
          setFieldErrors(formatted);
          throw new Error("Validation failed");
        } else {
          throw new Error(data.message || "Failed to register");
        }
      }

      // Save token and user details to localStorage
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      // Also set token in cookie for server-side endpoints
      document.cookie = `token=${data.token}; path=/; max-age=86400; SameSite=Strict`;

      // Redirect to dashboard
      router.push("/dashboard");
    } catch (err) {
      if (err.message !== "Validation failed") {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4 relative overflow-hidden">
      {/* Background gradients */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-teal-500/10 rounded-full blur-[100px]" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-80 h-80 bg-indigo-500/10 rounded-full blur-[100px]" />

      <div className="w-full max-w-md bg-slate-900/60 backdrop-blur-md border border-slate-800 p-8 rounded-2xl shadow-2xl relative z-10">
        <div className="text-center mb-6">
          <Link href="/" className="inline-flex items-center space-x-2 mb-4">
            <span className="h-8 w-8 rounded-lg bg-teal-500 flex items-center justify-center font-bold text-slate-950 text-sm">
              PT
            </span>
            <span className="font-semibold text-lg tracking-wide text-teal-400">
              PrimeTrade.ai
            </span>
          </Link>
          <h2 className="text-2xl font-bold text-white">Get Started</h2>
          <p className="text-xs text-slate-400 mt-1">
            Create an account to test roles and CRUD operations
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium animate-fadeIn">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              className={`w-full bg-slate-950 border ${
                fieldErrors.name ? "border-red-500" : "border-slate-800"
              } rounded-lg px-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-teal-500 transition`}
            />
            {fieldErrors.name && (
              <span className="text-[11px] text-red-400 mt-1 block">{fieldErrors.name}</span>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="john@example.com"
              className={`w-full bg-slate-950 border ${
                fieldErrors.email ? "border-red-500" : "border-slate-800"
              } rounded-lg px-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-teal-500 transition`}
            />
            {fieldErrors.email && (
              <span className="text-[11px] text-red-400 mt-1 block">{fieldErrors.email}</span>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min. 6 characters"
              className={`w-full bg-slate-950 border ${
                fieldErrors.password ? "border-red-500" : "border-slate-800"
              } rounded-lg px-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-teal-500 transition`}
            />
            {fieldErrors.password && (
              <span className="text-[11px] text-red-400 mt-1 block">{fieldErrors.password}</span>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Select Role (For testing RBAC)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole("user")}
                className={`py-2 text-xs font-semibold rounded-lg border transition ${
                  role === "user"
                    ? "bg-teal-500/10 border-teal-500 text-teal-400"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                Standard User
              </button>
              <button
                type="button"
                onClick={() => setRole("admin")}
                className={`py-2 text-xs font-semibold rounded-lg border transition ${
                  role === "admin"
                    ? "bg-teal-500/10 border-teal-500 text-teal-400"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                Admin User
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold py-2.5 rounded-lg text-sm transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg mt-6"
          >
            {loading ? "Creating account..." : "Sign Up"}
          </button>
        </form>

        <div className="text-center mt-6 pt-6 border-t border-slate-800/60">
          <p className="text-xs text-slate-400">
            Already have an account?{" "}
            <Link href="/login" className="text-teal-400 hover:underline font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
