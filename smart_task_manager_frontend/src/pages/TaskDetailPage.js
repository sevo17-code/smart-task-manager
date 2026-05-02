import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import api from "../services/api";

function TaskDetailPage() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    async function loadTask() {
      try {
        const [taskResponse, categoriesResponse] = await Promise.all([
          api.get(`/tasks/${taskId}`),
          api.get("/categories")
        ]);
        setTask({
          ...taskResponse.data,
          due_date: taskResponse.data.due_date ? taskResponse.data.due_date.slice(0, 16) : ""
        });
        setCategories(categoriesResponse.data);
      } catch (err) {
        setError(err.response?.data?.detail || "Could not load task details.");
      }
    }

    loadTask();
  }, [taskId]);

  const onChange = (event) => {
    const { name, value } = event.target;
    setTask((prev) => ({ ...prev, [name]: value }));
  };

  const onSave = async (event) => {
    event.preventDefault();
    if (!task) {
      return;
    }
    setError("");
    setIsSaving(true);
    try {
      await api.put(`/tasks/${taskId}`, {
        title: task.title,
        description: task.description,
        status: task.status,
        due_date: task.due_date ? new Date(task.due_date).toISOString() : null,
        category_id: task.category_id ? Number(task.category_id) : null
      });
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.detail || "Could not save task.");
    } finally {
      setIsSaving(false);
    }
  };

  const onDelete = async () => {
    try {
      await api.delete(`/tasks/${taskId}`);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.detail || "Could not delete task.");
    }
  };

  if (!task) {
    return <p className="muted-text">Loading task details...</p>;
  }

  return (
    <section className="page-card">
      <h1>Task Details</h1>
      {error && <p className="error-text">{error}</p>}

      <form onSubmit={onSave} className="form-grid">
        <label className="field">
          <span>Title</span>
          <input className="input" name="title" value={task.title} onChange={onChange} required />
        </label>

        <label className="field">
          <span>Description</span>
          <textarea className="input textarea" name="description" value={task.description || ""} onChange={onChange} />
        </label>

        <label className="field">
          <span>Status</span>
          <select className="input" name="status" value={task.status} onChange={onChange}>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </label>

        <label className="field">
          <span>Due Date</span>
          <input className="input" type="datetime-local" name="due_date" value={task.due_date || ""} onChange={onChange} />
        </label>

        <label className="field">
          <span>Category</span>
          <select className="input" name="category_id" value={task.category_id || ""} onChange={onChange}>
            <option value="">No Category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <div className="button-row">
          <button type="submit" className="button" disabled={isSaving}>
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
          <button type="button" className="button button-danger" onClick={onDelete}>
            Delete Task
          </button>
        </div>
      </form>
    </section>
  );
}

export default TaskDetailPage;

