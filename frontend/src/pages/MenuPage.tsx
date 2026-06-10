// src/pages/MenuPage.tsx
import React, { useEffect, useState } from 'react';
import type { Category, MenuItem } from '../types/menu';
import { getMenu } from '../api/menuApi';
import { CategoryFilter } from '../components/menu/CategoryFilter';
import { MenuList } from '../components/menu/MenuList';

const MenuPage: React.FC = () => {
  const [menu, setMenu] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategoryId, setActiveCategoryId] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        const data = await getMenu();
        if (cancelled) return;
        setMenu(data);
      } catch (e) {
        console.error('Failed to load menu', e);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSelectCategory = (id: number | null) => {
    setActiveCategoryId(id);
  };

  // плоский список товаров для активной категории
  const filteredItems: MenuItem[] = (() => {
    if (!menu.length) return [];
    if (activeCategoryId === null) {
      return menu.flatMap((cat) => cat.items);
    }
    const cat = menu.find((c) => c.id === activeCategoryId);
    return cat ? cat.items : [];
  })();

  return (
    <main className="menu-page">
      <div className="container">
        {/* Шапка как у Макдональдса: крупный заголовок и описание */}
        <header className="menu-page__header">
          <div className="menu-page__header-main">
            <h1 className="menu-page__title">Меню BeanGo</h1>
            <p className="menu-page__subtitle">
              Все напитки, десерты и выпечка в одном месте.
              Выберите категорию выше и добавьте любимые позиции в корзину.
            </p>
          </div>
        </header>

        {loading && menu.length === 0 ? (
          <div className="menu-page__state">Загружаем меню…</div>
        ) : menu.length === 0 ? (
          <div className="menu-page__state">
            Меню пока пусто. Проверьте настройки в админке или данные в базе.
          </div>
        ) : (
          <>
            {/* Вкладки‑категории полосой, как табы */}
            <section className="menu-page__filters">
              <CategoryFilter
                categories={menu.map((c) => ({ id: c.id, name: c.name }))}
                activeCategoryId={activeCategoryId}
                onSelectCategory={handleSelectCategory}
              />
            </section>

            {/* Большая зона с карточками (MenuList сам рисует сетку) */}
            <section className="menu-page__content">
              <div className="menu-page__content-inner">
                <MenuList items={filteredItems} />
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
};

export default MenuPage;