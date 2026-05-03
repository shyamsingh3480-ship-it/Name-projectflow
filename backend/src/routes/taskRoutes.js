import express from "express";
import { body, param } from "express-validator";
import { createTask, listTasks, updateTaskStatus } from "../controllers/taskController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";

const router = express.Router();

router
  .route("/")
  .get(protect, listTasks)
  .post(
    protect,
    authorize("Admin"),
    [
      body("title").trim().notEmpty().withMessage("Title is required"),
      body("description").optional().trim(),
      body("projectId").isMongoId().withMessage("Valid projectId is required"),
      body("assignedTo").isMongoId().withMessage("Valid assignedTo user id is required"),
      body("status").optional().isIn(["Todo", "In Progress", "Done"]).withMessage("Invalid status"),
      body("dueDate").isISO8601().withMessage("Valid dueDate is required")
    ],
    validateRequest,
    createTask
  );

router.patch(
  "/:id/status",
  protect,
  [
    param("id").isMongoId().withMessage("Invalid task id"),
    body("status").isIn(["Todo", "In Progress", "Done"]).withMessage("Invalid status")
  ],
  validateRequest,
  updateTaskStatus
);

export default router;
