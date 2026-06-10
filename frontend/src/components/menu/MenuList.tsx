// src/components/menu/MenuList.tsx
import React from 'react';
import type { MenuItem } from '../../types/menu';
import { MenuItemCard } from './MenuItemCard';

type Props = {
  items: MenuItem[];
};

export const MenuList: React.FC<Props> = ({ items }) => {
  if (items.length === 0) {
    return (
      <div className="menu-list__empty">
        В этой категории пока пусто.
      </div>
    );
  }

  return (
    <div className="menu-list">
      <div className="menu-list__grid">
        {items.map((item) => (
          <MenuItemCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
};