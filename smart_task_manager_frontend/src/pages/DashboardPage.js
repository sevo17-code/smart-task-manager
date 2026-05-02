import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import CategoryFilter from "../components/CategoryFilter";
import TaskCard from "../components/TaskCard";
import api from "../services/api";

const initialTask = {
  title: "",
  description: "",
  due_date: "",
  category_id: "",
  status: "pending"
};

function DashboardPage() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [search, setSearch] = useState("");
  const [newTask, setNewTask] = useState(initialTask);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCategories = useCallback(async () => {
    const response = await api.get("/categories");
    setCategories(response.data);
  }, []);

  const loadTasks = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const response = await api.get("/tasks", {
        params: {
          status: statusFilter || undefined,
          category_id: categoryFilter || undefined,
          search: search || undefined,
          sort_by: "created_at",
          order: "desc"
        }
      });
      setTasks(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Could not load tasks.");
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, categoryFilter, search]);

  useEffect(() => {
    loadCategories().catch(() => setCategories([]));
  }, [loadCategories]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const onTaskInputChange = (event) => {
    const { name, value } = event.target;
    setNewTask((prev) => ({ ...prev, [name]: value }));
  };

  const createTask = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await api.post("/tasks", {
        ...newTask,
        category_id: newTask.category_id ? Number(newTask.category_id) : null,
        due_date: newTask.due_date ? new Date(newTask.due_date).toISOString() : null
      });
      setNewTask(initialTask);
      await loadTasks();
    } catch (err) {
      setError(err.response?.data?.detail || "Could not create task.");
    }
  };

  const updateTaskStatus = async (task, status) => {
    try {
      await api.put(`/tasks/${task.id}`, { status });
      await loadTasks();
    } catch (err) {
      setError(err.response?.data?.detail || "Could not update task.");
    }
  };

  const deleteTask = async (taskId) => {
    try {
      await api.delete(`/tasks/${taskId}`);
      await loadTasks();
    } catch (err) {
      setError(err.response?.data?.detail || "Could not delete task.");
    }
  };

  const groupedTasks = useMemo(
    () => ({
      pending: tasks.filter((task) => task.status === "pending"),
      in_progress: tasks.filter((task) => task.status === "in_progress"),
      completed: tasks.filter((task) => task.status === "completed")
    }),
    [tasks]
  );

  return (
    <section className="page-stack">
      <section className="page-card">
        <h1>Create Task</h1>
        <form onSubmit={createTask} className="form-grid form-inline">
          <input
            className="input"
            name="title"
            placeholder="Task title"
            value={newTask.title}
            onChange={onTaskInputChange}
            required
          />
          <input
            className="input"
            name="description"
            placeholder="Task description"
            value={newTask.description}
            onChange={onTaskInputChange}
          />
          <input className="input" type="datetime-local" name="due_date" value={newTask.due_date} onChange={onTaskInputChange} />
          <select className="input" name="category_id" value={newTask.category_id} onChange={onTaskInputChange}>
            <option value="">No Category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <button type="submit" className="button">
            Add Task
          </button>
        </form>
      </section>

      <section className="page-card">
        <h2>Filters</h2>
        <div className="filters-row">
          <label className="field">
            <span>Status</span>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="input">
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </label>
          <CategoryFilter categories={categories} value={categoryFilter} onChange={setCategoryFilter} />
          <label className="field">
            <span>Search</span>
            <input
              className="input"
              placeholder="Search title or description"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
        </div>
      </section>

      {error && <p className="error-text">{error}</p>}
      {isLoading && <p className="muted-text">Loading tasks...</p>}

      {!isLoading && (
        <section className="task-board">
          {Object.entries(groupedTasks).map(([status, items]) => (
            <div key={status} className="board-column">
              <h3>{status.replace("_", " ")}</h3>
              <div className="task-grid">
                {items.length === 0 && <p className="muted-text">No tasks here yet.</p>}
                {items.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onStatusChange={updateTaskStatus}
                    onDelete={deleteTask}
                    onView={(taskId) => navigate(`/tasks/${taskId}`)}
                  />
                ))}
              </div>
            </div>
          ))}
        </section>
      )}
    </section>
  );
}

export default DashboardPage;

