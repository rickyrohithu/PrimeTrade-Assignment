import Link from "next/link";

export default function Home() {
  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between overflow-hidden font-sans">
      {/* Decorative glowing gradient spheres */}
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-teal-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-35 pointer-events-none" />

      {/* Navbar */}
      <header className="relative z-10 border-b border-slate-900 bg-slate-900/20 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-teal-400 to-emerald-500 flex items-center justify-center font-bold text-slate-950 text-base shadow-[0_0_15px_rgba(45,212,191,0.3)]">
              PT
            </span>
            <span className="font-semibold text-lg tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-400">
              PrimeTrade.ai
            </span>
          </div>

          <div className="flex space-x-4">
            <Link
              href="/login"
              className="text-xs font-semibold text-slate-300 hover:text-white px-4 py-2 rounded-lg hover:bg-slate-900 transition"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="text-xs font-bold bg-teal-500 hover:bg-teal-400 text-slate-950 px-4 py-2 rounded-lg transition shadow-[0_0_15px_rgba(45,212,191,0.2)]"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-8">
        <div className="space-y-4">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-teal-500/10 text-teal-400 border border-teal-500/25 animate-pulse">
            Backend Dev Internship Assignment
          </span>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
            Secure, Role-Based <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 via-blue-400 to-indigo-400">
              Task Management REST API
            </span>
          </h1>
          <p className="max-w-2xl mx-auto text-sm sm:text-base text-slate-400 leading-relaxed">
            A state-of-the-art Next.js implementation incorporating JWT authentication, 
            Role-Based Access Control (RBAC), database schemas, Zod request validations, and an interactive Swagger Tester.
          </p>
        </div>

        {/* CTA buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
          <Link
            href="/register"
            className="w-full sm:w-auto bg-gradient-to-r from-teal-400 to-emerald-500 hover:from-teal-350 hover:to-emerald-400 text-slate-950 font-bold px-8 py-3.5 rounded-xl text-sm transition shadow-[0_0_25px_rgba(45,212,191,0.3)] hover:scale-[1.02]"
          >
            Launch Client Dashboard
          </Link>
          <Link
            href="/api-docs"
            className="w-full sm:w-auto bg-slate-900 hover:bg-slate-850 text-slate-200 border border-slate-800 hover:border-slate-700 font-bold px-8 py-3.5 rounded-xl text-sm transition hover:scale-[1.02]"
          >
            Explore Interactive API Docs
          </Link>
        </div>

        {/* Feature Grid */}
        <section className="w-full pt-16 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div className="bg-slate-900/40 backdrop-blur-md border border-slate-900 p-6 rounded-xl hover:border-slate-850 transition">
            <span className="h-10 w-10 rounded-lg bg-teal-500/10 flex items-center justify-center font-bold text-teal-400 text-sm mb-4">
              🔑
            </span>
            <h3 className="text-base font-bold text-white mb-2">JWT Authentication</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Token signing & verifying (1-day expiry) with bcrypt password hashing and client cookie/header parsing.
            </p>
          </div>

          <div className="bg-slate-900/40 backdrop-blur-md border border-slate-900 p-6 rounded-xl hover:border-slate-850 transition">
            <span className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center font-bold text-blue-400 text-sm mb-4">
              🛡️
            </span>
            <h3 className="text-base font-bold text-white mb-2">Role-Based Access (RBAC)</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Granular permission gating. Standard users are restricted to owned tasks, while admins query all tasks and reassign assignees.
            </p>
          </div>

          <div className="bg-slate-900/40 backdrop-blur-md border border-slate-900 p-6 rounded-xl hover:border-slate-850 transition">
            <span className="h-10 w-10 rounded-lg bg-indigo-500/10 flex items-center justify-center font-bold text-indigo-400 text-sm mb-4">
              📋
            </span>
            <h3 className="text-base font-bold text-white mb-2">Interactive Specs</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Built-in Swagger-like dashboard console to dispatch test payloads, review response codes, and test the endpoints live.
            </p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-900 py-6 text-center text-xs text-slate-500">
        <p>&copy; {new Date().getFullYear()} PrimeTrade.ai Hiring Assignment. Developed by Backend Intern Candidate.</p>
      </footer>
    </div>
  );
}
