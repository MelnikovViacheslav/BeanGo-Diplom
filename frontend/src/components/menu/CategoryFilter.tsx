// src/components/menu/CategoryFilter.tsx
import React from 'react';

// отдельный простой тип только для фильтра
export type CategoryFilterItem = {
  id: number;
  name: string;
};

type Props = {
  categories: CategoryFilterItem[];
  activeCategoryId: number | null;
  onSelectCategory: (id: number | null) => void;
};

export const CategoryFilter: React.FC<Props> = ({
  categories,
  activeCategoryId,
  onSelectCategory,
}) => {
  return (
    <div className="category-filter">
      <button
        type="button"
        className={activeCategoryId === null ? 'active' : ''}
        onClick={() => onSelectCategory(null)}
      >
        Все
      </button>
      {categories.map((cat) => (
        <button
          key={cat.id}
          type="button"
          className={activeCategoryId === cat.id ? 'active' : ''}
          onClick={() => onSelectCategory(cat.id)}
        >
          {cat.name}
        </button>
      ))}
    </div>
  );
};