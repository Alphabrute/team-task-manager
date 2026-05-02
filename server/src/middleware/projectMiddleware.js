import prisma from "../utils/prisma.js";
import { AppError, asyncHandler, parseId } from "../utils/http.js";

export const requireProjectMember = asyncHandler(async (req, res, next) => {
  const projectId = parseId(req.params.projectId, "Project ID");
  const project = await prisma.project.findUnique({
    where: { id: projectId }
  });

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  const membership = await prisma.projectMember.findUnique({
    where: {
      userId_projectId: {
        userId: req.user.id,
        projectId
      }
    }
  });

  if (!membership) {
    throw new AppError("You do not have access to this project", 403);
  }

  req.project = project;
  req.projectId = projectId;
  req.projectMembership = membership;
  next();
});

export const requireProjectAdmin = (req, res, next) => {
  if (req.projectMembership?.role !== "ADMIN") {
    return next(new AppError("Admin access is required for this action", 403));
  }
  next();
};
