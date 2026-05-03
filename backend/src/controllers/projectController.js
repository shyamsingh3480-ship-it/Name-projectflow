import Project from "../models/Project.js";
import Task from "../models/Task.js";
import User from "../models/User.js";

const projectPopulate = [
  { path: "members", select: "name email role" },
  { path: "createdBy", select: "name email role" }
];

export const createProject = async (req, res, next) => {
  try {
    const { name, description, members = [] } = req.body;
    const memberIds = [...new Set([req.user._id.toString(), ...members])];

    const project = await Project.create({
      name,
      description,
      members: memberIds,
      createdBy: req.user._id
    });

    await project.populate(projectPopulate);
    res.status(201).json({ project });
  } catch (error) {
    next(error);
  }
};

export const listProjects = async (req, res, next) => {
  try {
    const filter =
      req.user.role === "Admin"
        ? { $or: [{ createdBy: req.user._id }, { members: req.user._id }] }
        : { members: req.user._id };

    const projects = await Project.find(filter)
      .populate(projectPopulate)
      .sort({ createdAt: -1 });

    res.json({ projects });
  } catch (error) {
    next(error);
  }
};

export const getProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id).populate(projectPopulate);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const canAccess =
      project.createdBy._id.equals(req.user._id) ||
      project.members.some((member) => member._id.equals(req.user._id));

    if (!canAccess) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const tasks = await Task.find({ projectId: project._id })
      .populate("projectId", "name description")
      .populate("assignedTo", "name email role")
      .populate("createdBy", "name email role")
      .sort({ dueDate: 1 });

    res.json({ project, tasks });
  } catch (error) {
    next(error);
  }
};

export const addMember = async (req, res, next) => {
  try {
    const { userId } = req.body;
    const [project, user] = await Promise.all([
      Project.findById(req.params.id),
      User.findById(userId).select("name email role")
    ]);

    if (!project) return res.status(404).json({ message: "Project not found" });
    if (!user) return res.status(404).json({ message: "User not found" });
    if (!project.createdBy.equals(req.user._id)) {
      return res.status(403).json({ message: "Only the project admin can add members" });
    }

    if (!project.members.some((memberId) => memberId.equals(user._id))) {
      project.members.push(user._id);
      await project.save();
    }

    await project.populate(projectPopulate);
    res.json({ project });
  } catch (error) {
    next(error);
  }
};

export const removeMember = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const project = await Project.findById(req.params.id);

    if (!project) return res.status(404).json({ message: "Project not found" });
    if (!project.createdBy.equals(req.user._id)) {
      return res.status(403).json({ message: "Only the project admin can remove members" });
    }
    if (project.createdBy.equals(userId)) {
      return res.status(400).json({ message: "Project creator cannot be removed" });
    }

    project.members = project.members.filter((memberId) => !memberId.equals(userId));
    await project.save();
    await project.populate(projectPopulate);

    res.json({ project });
  } catch (error) {
    next(error);
  }
};
