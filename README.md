# PrimeTrade.ai – Task Management REST API Workspace

This repository contains the completed Backend Developer (Intern) technical assessment: a secure, highly scalable, and role-based REST API built with Next.js App Router, MongoDB, and Tailwind CSS.

## 🚀 Features Implemented

### 1. Backend (Primary Focus)
*   **Authentication**: Complete JWT-based registration, login, profile check (`/me`), and logout endpoints.
*   **Role-Based Access Control (RBAC)**: Custom gating logic separating standard `user` and `admin` roles:
    *   **Admins**: Full CRUD permissions across all tasks and user profiles, with the ability to assign tasks to other registered standard users.
    *   **Users**: Standard users are fully isolated to their own tasks. They can only view, update, or delete tasks they created or were explicitly assigned to.
*   **Validation**: Robust schema-level inputs verification using **Zod** validator.
*   **API Versioning**: Enforced clean URL paths under `/api/v1/...`.
*   **Error Handling**: Centralized validation formats, error boundaries, and correct HTTP status codes.
*   **Structured Logging**: Built-in production-grade logging utility (`src/lib/logger.js`) outputting color-coded logs in development mode and machine-parseable structured **JSON objects** in production mode.
*   **API Documentation**: Native interactive Swagger (OpenAPI) tester UI accessible directly at `/api-docs` or programmatically via `/api/v1/docs`.

### 2. Frontend (Interactive Tester Dashboard)
*   **Modern Design**: A dark-slate theme featuring subtle grid-pattern background overlays, emerald-teal buttons, and responsive stats cards.
*   **Task Workspaces**: Custom dashboard scopes dynamically based on roles.
*   **Assignment Logs**: Task footers display both "Assigned To" and "Assigned By" details.
*   **Tester Help Banner**: Integrated quick login guidance box to test roles easily.

---

## 📂 Project Architecture

```
primetrade/
├── src/
│   ├── app/
│   │   ├── api/v1/
│   │   │   ├── auth/          # Login, Register, Logout, Me API
│   │   │   ├── docs/          # Programmatic OpenAPI docs
│   │   │   ├── tasks/         # Scoped Task CRUD & Task by ID
│   │   │   └── users/         # Admin User retrieval
│   │   ├── api-docs/          # Interactive Swagger frontend console
│   │   ├── dashboard/         # Task workspace portal UI
│   │   ├── login/             # Login Form UI
│   │   ├── register/          # Registration Form UI
│   │   ├── globals.css        # Global Tailwind CSS imports
│   │   └── layout.js          # Root layout shell
│   ├── lib/
│   │   ├── auth.js            # JWT Token helpers & Gating middlewares
│   │   ├── db.js              # MongoDB Mongoose connection handler
│   │   └── logger.js          # Structured Logging utility
│   └── models/
│       ├── Task.js            # Task Schema
│       └── User.js            # User Schema
├── .env                       # Local Environment Variables
├── jsconfig.json              # Source Alias maps
└── postcss.config.js          # Tailwind v4 configuration
```

---

## 🛠️ Installation & Setup

### 1. Prerequisite: Run MongoDB
Ensure MongoDB is running locally on your Mac (runs on default port `27017`):
```bash
# Trust official tap
brew trust mongodb/brew

# Start MongoDB service
brew services start mongodb-community
```

### 2. Install Project Dependencies
```bash
npm install
```

### 3. Setup Environment variables
Configure the `.env` file in the root directory (one is already generated for you):
```env
MONGODB_URI=mongodb://127.0.0.1:27017/primetrade
JWT_SECRET=super_secret_jwt_key_primetrade_12345
```

### 4. Run Development Server
```bash
npm run dev
# The workspace launches at http://localhost:3000
```
---

## 📈 Scalability Roadmap

For high-traffic, production-level deployment, the architecture is ready to scale via:
1.  **Horizontal Scaling & Load Balancing**: Run stateless Next.js app instances in a Kubernetes (EKS) cluster behind an AWS ALB or Nginx load balancer to distribute load evenly.
2.  **Caching (Redis)**: Cache active user profiles and lists of tasks inside an AWS ElastiCache Redis cluster, reducing read load on MongoDB databases by up to 80%.
3.  **Database Scalability**: Split read/write traffic using MongoDB Replica Sets (primary for writes, secondaries for reads) and enable MongoDB Sharding to partition collection documents across multiple storage nodes by user regions.
4.  **Message Queues (Asynchronous Tasks)**: Hand off background tasks (such as sending confirmation emails on registration or push notifications on task assignment) to RabbitMQ or BullMQ workers to keep the main HTTP request thread extremely light.
