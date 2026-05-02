import prisma from "../utils/prisma.js";
import { asyncHandler, userSelect } from "../utils/http.js";

const emptyStatusCounts = () => ({
  TODO: 0,
  IN_PROGRESS: 0,
  DONE: 0
});

const buildVisibleTaskWhere = (adminProjectIds, memberProjectIds, userId) => {
  const conditions = [];

  if (adminProjectIds.length > 0) {
    conditions.push({ projectId: { in: adminProjectIds } });
  }

  if (memberProjectIds.length > 0) {
    conditions.push({
      projectId: { in: memberProjectIds },
      assignedToId: userId
    });
  }

  return conditions.length > 0 ? { OR: conditions } : null;
};

export const getDashboard = asyncHandler(async (req, res) => {
  const memberships = await prisma.projectMember.findMany({
    where: { userId: req.user.id },
    select: {
      projectId: true,
      role: true
    }
  });

  const adminProjectIds = memberships
    .filter((membership) => membership.role === "ADMIN")
    .map((membership) => membership.projectId);
  const memberProjectIds = memberships
    .filter((membership) => membership.role === "MEMBER")
    .map((membership) => membership.projectId);
  const where = buildVisibleTaskWhere(adminProjectIds, memberProjectIds, req.user.id);

  if (!where) {
    return res.json({
      totalTasks: 0,
      tasksByStatus: emptyStatusCounts(),
      tasksPerUser: [],
      overdueTasks: [],
      upcomingTasks: [],
      recentTasks: []
    });
  }

  const tasks = await prisma.task.findMany({
    where,
    include: {
      assignedTo: { select: userSelect },
      project: {
        select: {
          id: true,
          name: true
        }
      }
    },
    orderBy: { updatedAt: "desc" }
  });

  const now = new Date();
  const nextWeek = new Date(now);
  nextWeek.setDate(now.getDate() + 7);

  const tasksByStatus = tasks.reduce((acc, task) => {
    acc[task.status] += 1;
    return acc;
  }, emptyStatusCounts());

  const adminTasks =
    adminProjectIds.length > 0
      ? await prisma.task.findMany({
          where: { projectId: { in: adminProjectIds } },
          include: {
            assignedTo: { select: userSelect }
          }
        })
      : [];

  const tasksPerUserMap = adminTasks.reduce((acc, task) => {
    const key = task.assignedToId;
    if (!acc.has(key)) {
      acc.set(key, {
        userId: task.assignedTo.id,
        name: task.assignedTo.name,
        email: task.assignedTo.email,
        count: 0
      });
    }
    acc.get(key).count += 1;
    return acc;
  }, new Map());

  res.json({
    totalTasks: tasks.length,
    tasksByStatus,
    tasksPerUser: Array.from(tasksPerUserMap.values()).sort((a, b) => b.count - a.count),
    overdueTasks: tasks
      .filter((task) => task.status !== "DONE" && task.dueDate < now)
      .sort((a, b) => a.dueDate - b.dueDate)
      .slice(0, 8),
    upcomingTasks: tasks
      .filter((task) => task.status !== "DONE" && task.dueDate >= now && task.dueDate <= nextWeek)
      .sort((a, b) => a.dueDate - b.dueDate)
      .slice(0, 8),
    recentTasks: tasks.slice(0, 8)
  });
});
