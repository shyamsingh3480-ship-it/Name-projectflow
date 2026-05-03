import express from "express";
import { body, param } from "express-validator";
import {
  addMember,
  createProject,
  getProject,
  listProjects,
  removeMember
} from "../controllers/projectController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";

const router = express.Router();

router
  .route("/")
  .get(protect, listProjects)
  .post(
    protect,
    authorize("Admin"),
    [
      body("name").trim().notEmpty().withMessage("Project name is required"),
      body("description").optional().trim(),
      body("members").optional().isArray().withMessage("Members must be an array")
    ],
    validateRequest,
    createProject
  );

router.get("/:id", protect, param("id").isMongoId().withMessage("Invalid project id"), validateRequest, getProject);

router.post(
  "/:id/members",
  protect,
  authorize("Admin"),
  [
    param("id").isMongoId().withMessage("Invalid project id"),
    body("userId").isMongoId().withMessage("Valid userId is required")
  ],
  validateRequest,
  addMember
);

router.delete(
  "/:id/members/:userId",
  protect,
  authorize("Admin"),
  [
    param("id").isMongoId().withMessage("Invalid project id"),
    param("userId").isMongoId().withMessage("Invalid user id")
  ],
  validateRequest,
  removeMember
);

export default router;
