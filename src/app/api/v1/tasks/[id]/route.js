import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Task from "@/models/Task";
import { getAuthUser } from "@/lib/auth";
import { z } from "zod";
import { logger } from "@/lib/logger";

const updateTaskSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  status: z.enum(["pending", "in-progress", "completed"]).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  assignedTo: z.string().optional(),
});

// GET single task details
export async function GET(req, { params }) {
  const { id } = await params;
  try {
    const user = await getAuthUser(req);
    if (!user) {
      logger.warn("GET task by ID attempt failed: unauthorized", { taskId: id });
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await dbConnect();

    const task = await Task.findById(id)
      .populate("assignedTo", "name email role")
      .populate("createdBy", "name email role");

    if (!task) {
      logger.warn("GET task by ID failed: task not found", { taskId: id });
      return NextResponse.json(
        { success: false, message: "Task not found" },
        { status: 404 }
      );
    }

    // Authorization check: standard user can only access their own tasks
    if (
      user.role !== "admin" &&
      task.assignedTo._id.toString() !== user._id.toString() &&
      task.createdBy._id.toString() !== user._id.toString()
    ) {
      logger.warn("GET task by ID failed: forbidden", { taskId: id, userId: user._id });
      return NextResponse.json(
        { success: false, message: "Forbidden" },
        { status: 403 }
      );
    }

    logger.info("GET task by ID success", { taskId: id, userId: user._id });
    return NextResponse.json({ success: true, task }, { status: 200 });
  } catch (error) {
    logger.error("GET task by ID error", { taskId: id, error: error.message, stack: error.stack });
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

// PUT update a task
export async function PUT(req, { params }) {
  const { id } = await params;
  try {
    const user = await getAuthUser(req);
    if (!user) {
      logger.warn("PUT task attempt failed: unauthorized", { taskId: id });
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await dbConnect();
    const body = await req.json();

    const validation = updateTaskSchema.safeParse(body);
    if (!validation.success) {
      logger.warn("PUT task validation failed", { taskId: id, errors: validation.error.format() });
      return NextResponse.json(
        { success: false, errors: validation.error.format() },
        { status: 400 }
      );
    }

    const task = await Task.findById(id);
    if (!task) {
      logger.warn("PUT task failed: task not found", { taskId: id });
      return NextResponse.json(
        { success: false, message: "Task not found" },
        { status: 404 }
      );
    }

    // Authorization check: standard user can only update their own tasks
    if (
      user.role !== "admin" &&
      task.assignedTo.toString() !== user._id.toString() &&
      task.createdBy.toString() !== user._id.toString()
    ) {
      logger.warn("PUT task failed: forbidden", { taskId: id, userId: user._id });
      return NextResponse.json(
        { success: false, message: "Forbidden" },
        { status: 403 }
      );
    }

    const dataToUpdate = { ...validation.data };

    // Prevent non-admins from changing task assignment
    if (user.role !== "admin") {
      delete dataToUpdate.assignedTo;
    }

    const updatedTask = await Task.findByIdAndUpdate(id, dataToUpdate, {
      new: true,
      runValidators: true,
    })
      .populate("assignedTo", "name email role")
      .populate("createdBy", "name email role");

    logger.info("PUT task success", { taskId: id, userId: user._id });

    return NextResponse.json(
      { success: true, message: "Task updated successfully", task: updatedTask },
      { status: 200 }
    );
  } catch (error) {
    logger.error("PUT task error", { taskId: id, error: error.message, stack: error.stack });
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE a task
export async function DELETE(req, { params }) {
  const { id } = await params;
  try {
    const user = await getAuthUser(req);
    if (!user) {
      logger.warn("DELETE task attempt failed: unauthorized", { taskId: id });
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await dbConnect();

    const task = await Task.findById(id);
    if (!task) {
      logger.warn("DELETE task failed: task not found", { taskId: id });
      return NextResponse.json(
        { success: false, message: "Task not found" },
        { status: 404 }
      );
    }

    // Authorization check: standard user can only delete their own tasks
    if (
      user.role !== "admin" &&
      task.assignedTo.toString() !== user._id.toString() &&
      task.createdBy.toString() !== user._id.toString()
    ) {
      logger.warn("DELETE task failed: forbidden", { taskId: id, userId: user._id });
      return NextResponse.json(
        { success: false, message: "Forbidden" },
        { status: 403 }
      );
    }

    await Task.findByIdAndDelete(id);

    logger.info("DELETE task success", { taskId: id, userId: user._id });

    return NextResponse.json(
      { success: true, message: "Task deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    logger.error("DELETE task error", { taskId: id, error: error.message, stack: error.stack });
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
