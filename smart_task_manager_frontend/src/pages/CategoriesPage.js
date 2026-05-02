import React, { useEffect, useState } from "react";

import api from "../services/api";

function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [newName, setNewName] = useState("");
  const [error, setError] = useState("");

  const loadCategories = async () => {
    try {
      const response = await api.get("/categories");
      setCategories(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Could not load categories.");
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const createCategory = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await api.post("/categories", { name: newName });
      setNewName("");
      await loadCategories();
    } catch (err) {
      setError(err.response?.data?.detail || "Could not create category.");
    }
  };

  const deleteCategory = async (categoryId) => {
    try {
      await api.delete(`/categories/${categoryId}`);
      await loadCategories();
    } catch (err) {
      setError(err.response?.data?.detail || "Could not delete category.");
    }
  };

  return (
    <section className="page-card">
      <h1>Categories</h1>
      <p className="muted-text">Create categories to keep your task board organized.</p>
      {error && <p className="error-text">{error}</p>}

      <form onSubmit={createCategory} className="form-grid form-inline">
        <input
          className="input"
          placeholder="Category name"
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
          required
        />
        <button type="submit" className="button">
          Add Category
        </button>
      </form>

      <div className="category-list">
        {categories.length === 0 && <p className="muted-text">No categories yet.</p>}
        {categories.map((category) => (
          <article className="category-item" key={category.id}>
            <span>{category.name}</span>
            <button type="button" className="button button-danger" onClick={() => deleteCategory(category.id)}>
              Delete
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

export default CategoriesPage;

