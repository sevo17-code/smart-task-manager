import React from "react";

import { formatDate } from "../utils/date";

const statusLabels = {
  pending: "Pending",
  in_progress: "In Progress",
  completed: "Completed"
};

function TaskCard({ task, onStatusChange, onDelete, onView }) {
  return (
    <article className="task-card">
      <header className="task-card-header">
        <h3>{task.title}</h3>
        <span className={`status-chip status-${task.status}`}>{statusLabels[task.status]}</span>
      </header>

      <p className="task-description">{task.description || "No description provided."}</p>

      <div className="task-meta">
        <span>Due: {formatDate(task.due_date)}</span>
        <span>Category: {task.category_id ?? "Unassigned"}</span>
      </div>

      <div className="task-actions">
        <select
          value={task.status}
          onChange={(event) => onStatusChange(task, event.target.value)}
          className="input"
        >
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
        <button type="button" className="button button-secondary" onClick={() => onView(task.id)}>
          Details
        </button>
        <button type="button" className="button button-danger" onClick={() => onDelete(task.id)}>
          Delete
        </button>
      </div>
    </article>
  );
}

export default TaskCard;

