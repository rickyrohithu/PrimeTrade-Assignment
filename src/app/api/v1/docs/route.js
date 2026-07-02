import { NextResponse } from "next/server";

export async function GET() {
  const spec = {
    openapi: "3.0.0",
    info: {
      title: "PrimeTrade AI Task Management API",
      description: "Secure, role-based REST API for managing users and tasks.",
      version: "1.0.0"
    },
    servers: [
      {
        url: "/api/v1",
        description: "Local Development Server"
      }
    ],
    paths: {
      "/auth/register": {
        post: {
          summary: "Register a new user",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["name", "email", "password"],
                  properties: {
                    name: { type: "string", example: "John Doe" },
                    email: { type: "string", format: "email", example: "john@example.com" },
                    password: { type: "string", format: "password", example: "secret123" },
                    role: { type: "string", enum: ["user", "admin"], default: "user", example: "user" }
                  }
                }
              }
            }
          },
          responses: {
            201: { description: "User registered successfully" },
            400: { description: "Validation error or email registered" }
          }
        }
      },
      "/auth/login": {
        post: {
          summary: "Log in user and return JWT",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["email", "password"],
                  properties: {
                    email: { type: "string", format: "email", example: "john@example.com" },
                    password: { type: "string", format: "password", example: "secret123" }
                  }
                }
              }
            }
          },
          responses: {
            200: { description: "Logged in successfully" },
            401: { description: "Invalid credentials" }
          }
        }
      },
      "/auth/me": {
        get: {
          summary: "Get currently logged-in user profile",
          security: [{ BearerAuth: [] }],
          responses: {
            200: { description: "Success" },
            401: { description: "Unauthorized" }
          }
        }
      },
      "/auth/logout": {
        post: {
          summary: "Log out user and clear session cookies",
          responses: {
            200: { description: "Logged out successfully" }
          }
        }
      },
      "/tasks": {
        get: {
          summary: "List tasks (Users see owned tasks; Admins see all tasks)",
          security: [{ BearerAuth: [] }],
          responses: {
            200: { description: "Success" },
            401: { description: "Unauthorized" }
          }
        },
        post: {
          summary: "Create a new task (Admins can assign to other users)",
          security: [{ BearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["title"],
                  properties: {
                    title: { type: "string", example: "Implement caching" },
                    description: { type: "string", example: "Configure Redis caching for hot paths" },
                    status: { type: "string", enum: ["pending", "in-progress", "completed"], default: "pending" },
                    priority: { type: "string", enum: ["low", "medium", "high"], default: "medium" },
                    assignedTo: { type: "string", description: "User ID (Admin only)", example: "647f8..." }
                  }
                }
              }
            }
          },
          responses: {
            201: { description: "Task created successfully" },
            400: { description: "Validation error" },
            401: { description: "Unauthorized" }
          }
        }
      },
      "/tasks/{id}": {
        get: {
          summary: "Get task details",
          security: [{ BearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          responses: {
            200: { description: "Success" },
            403: { description: "Forbidden" },
            404: { description: "Task not found" }
          }
        },
        put: {
          summary: "Update task properties",
          security: [{ BearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    description: { type: "string" },
                    status: { type: "string", enum: ["pending", "in-progress", "completed"] },
                    priority: { type: "string", enum: ["low", "medium", "high"] },
                    assignedTo: { type: "string", description: "Admin only" }
                  }
                }
              }
            }
          },
          responses: {
            200: { description: "Task updated successfully" },
            400: { description: "Validation error" },
            403: { description: "Forbidden" }
          }
        },
        delete: {
          summary: "Delete a task",
          security: [{ BearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          responses: {
            200: { description: "Task deleted successfully" },
            403: { description: "Forbidden" },
            404: { description: "Task not found" }
          }
        }
      },
      "/users": {
        get: {
          summary: "List all users (Admin only)",
          security: [{ BearerAuth: [] }],
          responses: {
            200: { description: "Success" },
            403: { description: "Forbidden: Admin required" }
          }
        }
      }
    },
    components: {
      securitySchemes: {
        BearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT"
        }
      }
    }
  };

  return NextResponse.json(spec);
}
