import StatusBadge from "./StatusBadge.jsx";

const TaskTable = ({ tasks, onStatusChange, allowStatusUpdate = false, canUpdateTask = () => true }) => {
  if (!tasks.length) {
    return <p className="empty">No tasks to show.</p>;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Task</th>
            <th>Project</th>
            <th>Assignee</th>
            <th>Status</th>
            <th>Due</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task._id}>
              <td>
                <strong>{task.title}</strong>
                <span>{task.description}</span>
              </td>
              <td>{task.projectId?.name || "Unknown"}</td>
              <td>{task.assignedTo?.name || "Unassigned"}</td>
              <td>
                {allowStatusUpdate && canUpdateTask(task) ? (
                  <select value={task.status} onChange={(event) => onStatusChange(task._id, event.target.value)}>
                    <option>Todo</option>
                    <option>In Progress</option>
                    <option>Done</option>
                  </select>
                ) : (
                  <StatusBadge status={task.status} />
                )}
              </td>
              <td>{new Date(task.dueDate).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TaskTable;
