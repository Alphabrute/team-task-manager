import { Router } from "express";
import {
  addMember,
  createProject,
  getProject,
  listProjects,
  removeMember
} from "../controllers/projectController.js";
import { createTask, getProjectTasks } from "../controllers/taskController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { requireProjectAdmin, requireProjectMember } from "../middleware/projectMiddleware.js";

const router = Router();

router.use(authMiddleware);

router.route("/").get(listProjects).post(createProject);
router.get("/:projectId", requireProjectMember, getProject);
router.post("/:projectId/members", requireProjectMember, requireProjectAdmin, addMember);
router.delete("/:projectId/members/:userId", requireProjectMember, requireProjectAdmin, removeMember);
router
  .route("/:projectId/tasks")
  .get(requireProjectMember, getProjectTasks)
  .post(requireProjectMember, requireProjectAdmin, createTask);

export default router;
