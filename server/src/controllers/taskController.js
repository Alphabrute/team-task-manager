import prisma from "../utils/prisma.js";
import {
  AppError,
  asyncHandler,
  optionalString,
  parseId,
  requireDate,
  requireEnum,
  requireString,
  userSelect
} from "../utils/http.js";

const TASK_PRIORITIES = ["LOW", "MEDIUM", "HIGH"];
const TASK_STATUSES = ["TODO", "IN_PROGRESS", "DONE"];

const taskInclude = {
  assignedTo: { select: userSelect },
  createdBy: { select: userSelect },
  project: {
    select: {
      id: true,
      name: true
    }
  }
};

const ensureAssignedUserIsProjectMember = async (projectId, assignedToId) => {
  const membership = await prisma.projectMember.findUnique({
    where: {
      userId_projectId: {
        userId: assignedToId,
        projectId
      }
    }
  });

  if (!membership) {
    throw new AppError("Assigned user must be a member of this project", 400);
  }
};

const getTaskAndMembership = async (taskId, userId) => {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: taskInclude
  });

  if (!task) {
    throw new AppError("Task not found", 404);
  }

  const membership = await prisma.projectMember.findUnique({
    where: {
      userId_projectId: {
        userId,
        projectId: task.projectId
      }
    }
  });

  if (!membership) {
    throw new AppError("You do not have access to this task", 403);
  }

  return { task, membership };
};

export const createTask = asyncHandler(async (req, res) => {
  const title = requireString(req.body.title, "Task title");
  const description = optionalString(req.body.description);
  const dueDate = requireDate(req.body.dueDate, "Due date");
  const priority = requireEnum(req.body.priority, TASK_PRIORITIES, "Priority");
  const assignedToId = parseId(req.body.assignedToId, "Assigned user ID");
  const status = req.body.status
    ? requireEnum(req.body.status, TASK_STATUSES, "Status")
    : "TODO";

  await ensureAssignedUserIsProjectMember(req.projectId, assignedToId);

  const task = await prisma.task.create({
    data: {
      title,
      description,
      dueDate,
      priority,
      status,
      projectId: req.projectId,
      assignedToId,
      createdById: req.user.id
    },
    include: taskInclude
  });

  res.status(201).json({ task });
});

export const getProjectTasks = asyncHandler(async (req, res) => {
  const where =
    req.projectMembership.role === "ADMIN"
      ? { projectId: req.projectId }
      : { projectId: req.projectId, assignedToId: req.user.id };

  const tasks = await prisma.task.findMany({
    where,
    include: taskInclude,
    orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }]
  });

  res.json({ tasks });
});

export const updateTask = asyncHandler(async (req, res) => {
  const taskId = parseId(req.params.taskId, "Task ID");
  const { task, membership } = await getTaskAndMembership(taskId, req.user.id);

  if (membership.role !== "ADMIN") {
    if (task.assignedToId !== req.user.id) {
      throw new AppError("Members can only update tasks assigned to them", 403);
    }

    const requestedFields = Object.keys(req.body);
    const onlyStatus = requestedFields.length === 1 && requestedFields[0] === "status";
    if (!onlyStatus) {
      throw new AppError("Members can only update the status of assigned tasks", 403);
    }

    const status = requireEnum(req.body.status, TASK_STATUSES, "Status");
    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: { status },
      include: taskInclude
    });

    return res.json({ task: updatedTask });
  }

  const data = {};

  if (req.body.title !== undefined) {
    data.title = requireString(req.body.title, "Task title");
  }
  if (req.body.description !== undefined) {
    data.description = optionalString(req.body.description);
  }
  if (req.body.dueDate !== undefined) {
    data.dueDate = requireDate(req.body.dueDate, "Due date");
  }
  if (req.body.priority !== undefined) {
    data.priority = requireEnum(req.body.priority, TASK_PRIORITIES, "Priority");
  }
  if (req.body.status !== undefined) {
    data.status = requireEnum(req.body.status, TASK_STATUSES, "Status");
  }
  if (req.body.assignedToId !== undefined) {
    const assignedToId = parseId(req.body.assignedToId, "Assigned user ID");
    await ensureAssignedUserIsProjectMember(task.projectId, assignedToId);
    data.assignedToId = assignedToId;
  }

  if (Object.keys(data).length === 0) {
    throw new AppError("No valid task fields were provided", 400);
  }

  const updatedTask = await prisma.task.update({
    where: { id: taskId },
    data,
    include: taskInclude
  });

  res.json({ task: updatedTask });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const taskId = parseId(req.params.taskId, "Task ID");
  const { membership } = await getTaskAndMembership(taskId, req.user.id);

  if (membership.role !== "ADMIN") {
    throw new AppError("Admin access is required for this action", 403);
  }

  await prisma.task.delete({ where: { id: taskId } });
  res.json({ message: "Task deleted successfully" });
});
