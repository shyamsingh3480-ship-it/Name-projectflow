import Task from "../models/Task.js";

export const getDashboard = async (req, res, next) => {
  try {
    const now = new Date();
    const taskFilter =
      req.user.role === "Admin"
        ? { $or: [{ createdBy: req.user._id }, { assignedTo: req.user._id }] }
        : { assignedTo: req.user._id };
    const assignedFilter = { assignedTo: req.user._id };

    const [tasks, assignedTasks, overdueTasks, summary] = await Promise.all([
      Task.find(taskFilter)
        .populate("projectId", "name")
        .populate("assignedTo", "name email role")
        .sort({ dueDate: 1 }),
      Task.find(assignedFilter)
        .populate("projectId", "name")
        .populate("assignedTo", "name email role")
        .sort({ dueDate: 1 }),
      Task.find({ ...assignedFilter, status: { $ne: "Done" }, dueDate: { $lt: now } })
        .populate("projectId", "name")
        .populate("assignedTo", "name email role")
        .sort({ dueDate: 1 }),
      Task.aggregate([
        { $match: taskFilter },
        { $group: { _id: "$status", count: { $sum: 1 } } }
      ])
    ]);

    const statusSummary = {
      Todo: 0,
      "In Progress": 0,
      Done: 0
    };

    summary.forEach((item) => {
      statusSummary[item._id] = item.count;
    });

    res.json({
      tasks,
      assignedTasks,
      overdueTasks,
      statusSummary
    });
  } catch (error) {
    next(error);
  }
};
