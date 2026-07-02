import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Task from "@/models/Task";
import { getAuthUser } from "@/lib/auth";
import { z } from "zod";
import { logger } from "@/lib/logger";

const createTaskSchema = z.object({
  title: z.string().min(1, { message: "Title is required" }).max(100),
  description: z.string().max(500).optional(),
  status: z.enum(["pending", "in-progress", "completed"]).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  assignedTo: z.string().optional(), // For admin assignment
});

// GET all tasks (scoped by user role)
export async function GET(req) {
  try {
    const user = await getAuthUser(req);
    if (!user) {
      logger.warn("GET tasks attempt failed: unauthorized");
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await dbConnect();

    let query = {};
    if (user.role !== "admin") {
      // Standard users only see tasks assigned to them or created by them
      query = {
        $or: [{ assignedTo: user._id }, { createdBy: user._id }],
      };
    }

    // Populate assignedTo and createdBy with user names and emails (excluding passwords)
    const tasks = await Task.find(query)
      .populate("assignedTo", "name email role")
      .populate("createdBy", "name email role")
      .sort({ createdAt: -1 });

    logger.info("Tasks list retrieved successfully", { userId: user._id, role: user.role, count: tasks.length });

    return NextResponse.json({ success: true, tasks }, { status: 200 });
  } catch (error) {
    logger.error("GET tasks error", { error: error.message, stack: error.stack });
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST create a task
export async function POST(req) {
  try {
    const user = await getAuthUser(req);
    if (!user) {
      logger.warn("POST task attempt failed: unauthorized");
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await dbConnect();
    const body = await req.json();

    const validation = createTaskSchema.safeParse(body);
    if (!validation.success) {
      logger.warn("POST task validation failed", { userId: user._id, errors: validation.error.format() });
      return NextResponse.json(
        { success: false, errors: validation.error.format() },
        { status: 400 }
      );
    }

    const { title, description, status, priority, assignedTo } = validation.data;

    // Determine who the task is assigned to
    let finalAssignedTo = user._id;
    if (user.role === "admin" && assignedTo) {
      finalAssignedTo = assignedTo;
    }

    const newTask = await Task.create({
      title,
      description: description || "",
      status: status || "pending",
      priority: priority || "medium",
      assignedTo: finalAssignedTo,
      createdBy: user._id,
    });

    const populatedTask = await Task.findById(newTask._id)
      .populate("assignedTo", "name email role")
      .populate("createdBy", "name email role");

    logger.info("Task created successfully", { taskId: populatedTask._id, title: populatedTask.title, assignedTo: populatedTask.assignedTo._id, createdBy: user._id });

    return NextResponse.json(
      { success: true, message: "Task created successfully", task: populatedTask },
      { status: 201 }
    );
  } catch (error) {
    logger.error("POST task error", { error: error.message, stack: error.stack });
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
