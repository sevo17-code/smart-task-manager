import React from "react";

function CategoryFilter({ categories, value, onChange }) {
  return (
    <label className="field">
      <span>Category</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} className="input">
        <option value="">All Categories</option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>
    </label>
  );
}

export default CategoryFilter;

