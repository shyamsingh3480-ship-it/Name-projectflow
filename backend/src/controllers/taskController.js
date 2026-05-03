import Project from "../models/Project.js";
import Task from "../models/Task.js";

const taskPopulate = [
  { path: "projectId", select: "name description" },
  { path: "assignedTo", select: "name email role" },
  { path: "createdBy", select: "name email role" }
];

const ensureProjectAdmin = async (projectId, userId) => {
  const project = await Project.findById(projectId);

  if (!project) {
    const error = new Error("Project not found");
    error.statusCode = 404;
    throw error;
  }

  if (!project.createdBy.equals(userId)) {
    const error = new Error("Only the project admin can manage tasks");
    error.statusCode = 403;
    throw error;
  }

  return project;
};

export const createTask = async (req, res, next) => {
  try {
    const { title, description, projectId, assignedTo, status, dueDate } = req.body;
    const project = await ensureProjectAdmin(projectId, req.user._id);

    if (!project.members.some((memberId) => memberId.equals(assignedTo))) {
      return res.status(400).json({ message: "Assigned user must be a project member" });
    }

    const task = await Task.create({
      title,
      description,
      projectId,
      assignedTo,
      status,
      dueDate,
      createdBy: req.user._id
    });

    await task.populate(taskPopulate);
    res.status(201).json({ task });
  } catch (error) {
    res.status(error.statusCode || 500);
    next(error);
  }
};

export const listTasks = async (req, res, next) => {
  try {
    const filter =
      req.user.role === "Admin"
        ? { $or: [{ createdBy: req.user._id }, { assignedTo: req.user._id }] }
        : { assignedTo: req.user._id };
    const tasks = await Task.find(filter).populate(taskPopulate).sort({ dueDate: 1 });
    res.json({ tasks });
  } catch (error) {
    next(error);
  }
};

export const updateTaskStatus = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const canUpdate =
      task.assignedTo.equals(req.user._id) ||
      (req.user.role === "Admin" && task.createdBy.equals(req.user._id));

    if (!canUpdate) {
      return res.status(403).json({ message: "Forbidden" });
    }

    task.status = req.body.status;
    await task.save();
    await task.populate(taskPopulate);

    res.json({ task });
  } catch (error) {
    next(error);
  }
};
