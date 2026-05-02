import { Router } from "express";
import { deleteTask, updateTask } from "../controllers/taskController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = Router();

router.use(authMiddleware);

router.route("/:taskId").patch(updateTask).delete(deleteTask);

export default router;
