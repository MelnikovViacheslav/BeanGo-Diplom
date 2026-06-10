// src/components/manager/ManagerToppings.tsx
import React, { useEffect, useState } from 'react';

type ManagerTopping = {
  id: number;
  name: string;
  price: number | string;
};

type EditToppingState = {
  id?: number;
  name: string;
  price: string;
};

const emptyTopping: EditToppingState = {
  name: '',
  price: '',
};

export const ManagerToppings: React.FC = () => {
  const [toppings, setToppings] = useState<ManagerTopping[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [edit, setEdit] = useState<EditToppingState>(emptyTopping);

  const isEditMode = typeof edit.id === 'number';

  const loadToppings = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/manager/menu/toppings', {
        credentials: 'include',
      });
      if (!res.ok) {
        throw new Error('Не удалось загрузить допинги');
      }
      const data = (await res.json()) as ManagerTopping[];
      setToppings(data);
    } catch (e: any) {
      console.error(e);
      setError(e.message || 'Ошибка загрузки допингов');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadToppings();
  }, []);

  const handleStartCreate = () => {
    setEdit(emptyTopping);
  };

  const handleStartEdit = (t: ManagerTopping) => {
    setEdit({
      id: t.id,
      name: t.name,
      price: String(t.price ?? ''),
    });
  };

  const handleCancelEdit = () => {
    setEdit(emptyTopping);
  };

  const handleChange =
    (field: keyof EditToppingState) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setEdit((prev) => ({
        ...prev,
        [field]: e.target.value,
      }));
    };

  const handleSave = async () => {
    if (!edit.name.trim()) {
      setError('Введите название допинга');
      return;
    }
    if (!edit.price.trim() || Number.isNaN(Number(edit.price))) {
      setError('Введите корректную цену');
      return;
    }

    try {
      setSaving(true);
      setError(null);

      const payload = {
        name: edit.name.trim(),
        price: Number(edit.price),
      };

      let url = '/api/manager/menu/toppings';
      let method: 'POST' | 'PATCH' = 'POST';

      if (isEditMode && edit.id) {
        url += `/${edit.id}`;
        method = 'PATCH';
      }

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error('Не удалось сохранить допинг');
      }

      await loadToppings();
      setEdit(emptyTopping);
    } catch (e: any) {
      console.error(e);
      setError(e.message || 'Ошибка сохранения допинга');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Удалить допинг?')) return;

    try {
      setSaving(true);
      setError(null);

      const res = await fetch(`/api/manager/menu/toppings/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!res.ok) {
        throw new Error('Не удалось удалить допинг');
      }

      await loadToppings();
    } catch (e: any) {
      console.error(e);
      setError(e.message || 'Ошибка удаления допинга');
    } finally {
      setSaving(false);
    }
  };

  const formatPrice = (p: number | string) => {
    const n = Number(p);
    if (Number.isNaN(n)) return p;
    return n.toFixed(2).replace(/\.00$/, '');
  };

  return (
    <div className="manager-toppings">
      <h2 className="manager-section-title">Допинги</h2>

      {error && (
        <div className="auth-message auth-message--error">
          {error}
        </div>
      )}

      <div className="manager-toppings__layout manager-menu-items__layout">
        {/* Список допингов */}
        <div className="manager-toppings__list manager-menu-items__list">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
            <p style={{ fontWeight: 500 }}>Все допинги</p>
            <button type="button" onClick={handleStartCreate}>
              Новый допинг
            </button>
          </div>

          {loading ? (
            <p>Загружаем допинги…</p>
          ) : toppings.length === 0 ? (
            <p>Допингов пока нет.</p>
          ) : (
            <table className="manager-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Название</th>
                  <th>Цена</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {toppings.map((t) => (
                  <tr key={t.id}>
                    <td>{t.id}</td>
                    <td>{t.name}</td>
                    <td>{formatPrice(t.price)}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => handleStartEdit(t)}
                      >
                        Редактировать
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(t.id)}
                      >
                        Удалить
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Форма допинга */}
        <div className="manager-toppings__form manager-menu-items__form">
          <h3>
            {isEditMode
              ? `Редактирование допинга #${edit.id}`
              : 'Новый допинг'}
          </h3>

          <div className="form-field">
            <label>
              Название
              <input
                type="text"
                value={edit.name}
                onChange={handleChange('name')}
              />
            </label>
          </div>

          <div className="form-field">
            <label>
              Цена
              <input
                type="number"
                step="0.01"
                value={edit.price}
                onChange={handleChange('price')}
              />
            </label>
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
            >
              {isEditMode ? 'Сохранить' : 'Создать'}
            </button>
            {isEditMode && (
              <button
                type="button"
                onClick={handleCancelEdit}
                disabled={saving}
              >
                Отмена
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};