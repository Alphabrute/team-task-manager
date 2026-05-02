import prisma from "../utils/prisma.js";
import {
  AppError,
  asyncHandler,
  isValidEmail,
  normalizeEmail,
  optionalString,
  parseId,
  requireString,
  userSelect
} from "../utils/http.js";

const projectInclude = {
  createdBy: { select: userSelect },
  members: {
    include: {
      user: { select: userSelect }
    },
    orderBy: { createdAt: "asc" }
  },
  _count: {
    select: {
      members: true,
      tasks: true
    }
  }
};

export const createProject = asyncHandler(async (req, res) => {
  const name = requireString(req.body.name, "Project name");
  const description = optionalString(req.body.description);

  const project = await prisma.project.create({
    data: {
      name,
      description,
      createdById: req.user.id,
      members: {
        create: {
          userId: req.user.id,
          role: "ADMIN"
        }
      }
    },
    include: projectInclude
  });

  res.status(201).json({
    project: {
      ...project,
      currentUserRole: "ADMIN"
    }
  });
});

export const listProjects = asyncHandler(async (req, res) => {
  const memberships = await prisma.projectMember.findMany({
    where: { userId: req.user.id },
    include: {
      project: {
        include: projectInclude
      }
    },
    orderBy: { createdAt: "desc" }
  });

  const projects = memberships.map((membership) => ({
    ...membership.project,
    currentUserRole: membership.role
  }));

  res.json({ projects });
});

export const getProject = asyncHandler(async (req, res) => {
  const taskWhere =
    req.projectMembership.role === "ADMIN"
      ? { projectId: req.projectId }
      : { projectId: req.projectId, assignedToId: req.user.id };

  const project = await prisma.project.findUnique({
    where: { id: req.projectId },
    include: {
      createdBy: { select: userSelect },
      members: {
        include: {
          user: { select: userSelect }
        },
        orderBy: { createdAt: "asc" }
      },
      tasks: {
        where: taskWhere,
        include: {
          assignedTo: { select: userSelect },
          createdBy: { select: userSelect }
        },
        orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }]
      }
    }
  });

  res.json({
    project: {
      ...project,
      currentUserRole: req.projectMembership.role
    }
  });
});

export const addMember = asyncHandler(async (req, res) => {
  const email = normalizeEmail(req.body.email);

  if (!isValidEmail(email)) {
    throw new AppError("A valid member email is required", 400);
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: userSelect
  });

  if (!user) {
    throw new AppError("User not found", 404);
  }

  const existingMembership = await prisma.projectMember.findUnique({
    where: {
      userId_projectId: {
        userId: user.id,
        projectId: req.projectId
      }
    }
  });

  if (existingMembership) {
    throw new AppError("User is already a member of this project", 409);
  }

  const member = await prisma.projectMember.create({
    data: {
      userId: user.id,
      projectId: req.projectId,
      role: "MEMBER"
    },
    include: {
      user: { select: userSelect }
    }
  });

  res.status(201).json({ member });
});

export const removeMember = asyncHandler(async (req, res) => {
  const userId = parseId(req.params.userId, "User ID");

  const member = await prisma.projectMember.findUnique({
    where: {
      userId_projectId: {
        userId,
        projectId: req.projectId
      }
    }
  });

  if (!member) {
    throw new AppError("Project member not found", 404);
  }

  if (member.role === "ADMIN" && userId === req.user.id) {
    const adminCount = await prisma.projectMember.count({
      where: {
        projectId: req.projectId,
        role: "ADMIN"
      }
    });

    if (adminCount <= 1) {
      throw new AppError("You cannot remove yourself as the only project admin", 400);
    }
  }

  await prisma.projectMember.delete({
    where: {
      userId_projectId: {
        userId,
        projectId: req.projectId
      }
    }
  });

  res.json({ message: "Member removed successfully" });
});
