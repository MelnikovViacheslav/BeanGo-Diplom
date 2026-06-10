// src/components/manager/ManagerMenuItems.tsx
import React, { useEffect, useState } from 'react';

type ManagerMenuItemSize = {
  id: number;
  cupSizeId: number;
  cupSizeName: string;
  base_price: string;
};

type ManagerMenuItemTopping = {
  id: number;
  name: string;
};

type ManagerMenuItem = {
  id: number;
  name: string;
  description: string | null;
  image_url: string | null;
  is_available?: boolean;
  sizes?: ManagerMenuItemSize[];
  toppings?: ManagerMenuItemTopping[];
};

type ManagerToppingOption = {
  id: number;
  name: string;
};

type ManagerCupSizeOption = {
  id: number;
  name: string;
};

type EditSizeRow = {
  id?: number;
  cupSizeId: number;
  base_price: string;
};

type EditState = {
  id?: number;
  name: string;
  description: string;
  imageFile: File | null;
  toppingIds: number[];
  sizes: EditSizeRow[];
};

const emptyEditState: EditState = {
  name: '',
  description: '',
  imageFile: null,
  toppingIds: [],
  sizes: [],
};

export const ManagerMenuItems: React.FC = () => {
  const [items, setItems] = useState<ManagerMenuItem[]>([]);
  const [toppingOptions, setToppingOptions] = useState<ManagerToppingOption[]>([]);
  const [cupSizeOptions, setCupSizeOptions] = useState<ManagerCupSizeOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [edit, setEdit] = useState<EditState>(emptyEditState);

  const isEditMode = typeof edit.id === 'number';

  const loadAll = async () => {
    try {
      setLoading(true);
      setError(null);

      const [itemsRes, toppingsRes, sizesRes] = await Promise.all([
        fetch('/api/manager/menu/items', { credentials: 'include' }),
        fetch('/api/manager/menu/toppings', { credentials: 'include' }),
        fetch('/api/menu/cup-sizes', { credentials: 'include' }), // подправь под свой эндпоинт
      ]);

      if (!itemsRes.ok) throw new Error('Не удалось загрузить товары');
      if (!toppingsRes.ok) throw new Error('Не удалось загрузить допинги');
      if (!sizesRes.ok) throw new Error('Не удалось загрузить размеры');

      const itemsData = (await itemsRes.json()) as ManagerMenuItem[];
      const toppingsData = (await toppingsRes.json()) as ManagerToppingOption[];
      const sizesData = (await sizesRes.json()) as ManagerCupSizeOption[];

      setItems(itemsData);
      setToppingOptions(toppingsData);
      setCupSizeOptions(sizesData);
    } catch (e: any) {
      console.error(e);
      setError(e.message || 'Ошибка загрузки данных');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleStartCreate = () => {
    setEdit(emptyEditState);
  };

  const handleStartEdit = (item: ManagerMenuItem) => {
    setEdit({
      id: item.id,
      name: item.name,
      description: item.description ?? '',
      imageFile: null,
      toppingIds: (item.toppings ?? []).map((t) => t.id),
      sizes: (item.sizes ?? []).map((s) => ({
        id: s.id,
        cupSizeId: s.cupSizeId,
        base_price: s.base_price,
      })),
    });
  };

  const handleCancelEdit = () => {
    setEdit(emptyEditState);
  };

  const handleChange =
    (field: 'name' | 'description') =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = e.target.value;
      setEdit((prev) => ({
        ...prev,
        [field]: value,
      }));
    };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setEdit((prev) => ({ ...prev, imageFile: file }));
  };

  const handleSave = async () => {
    if (!edit.name.trim()) {
      setError('Введите название товара');
      return;
    }

    try {
      setSaving(true);
      setError(null);

      const form = new FormData();
      form.append('name', edit.name.trim());
      form.append('description', edit.description.trim());
      form.append('toppingIds', JSON.stringify(edit.toppingIds));
      form.append(
        'sizes',
        JSON.stringify(
          edit.sizes.map((s) => ({
            id: s.id ?? null,
            cupSizeId: s.cupSizeId,
            base_price: s.base_price,
          })),
        ),
      );
      if (edit.imageFile) {
        form.append('image', edit.imageFile);
      }

      let url = '/api/manager/menu/items';
      let method: 'POST' | 'PATCH' = 'POST';

      if (isEditMode && edit.id) {
        url += `/${edit.id}`;
        method = 'PATCH';
      }

      const res = await fetch(url, {
        method,
        body: form,
        credentials: 'include',
      });

      if (!res.ok) {
        const text = await res.text();
        console.error('save item error body:', text);
        throw new Error('Не удалось сохранить товар');
      }

      await loadAll();
      setEdit(emptyEditState);
    } catch (e: any) {
      console.error(e);
      setError(e.message || 'Ошибка сохранения товара');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Удалить товар?')) return;

    try {
      setSaving(true);
      setError(null);

      const res = await fetch(`/api/manager/menu/items/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!res.ok) {
        throw new Error('Не удалось удалить товар');
      }

      await loadAll();
    } catch (e: any) {
      console.error(e);
      setError(e.message || 'Ошибка удаления товара');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="manager-menu-items">
      <h2 className="manager-section-title">Товары</h2>

      {error && (
        <div className="auth-message auth-message--error">
          {error}
        </div>
      )}

      <div className="manager-menu-items__layout">
        {/* Список товаров */}
        <div className="manager-menu-items__list">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
            <p style={{ fontWeight: 500 }}>Все товары</p>
            <button type="button" onClick={handleStartCreate}>
              Новый товар
            </button>
          </div>

          {loading ? (
            <p>Загружаем данные…</p>
          ) : items.length === 0 ? (
            <p>Товаров пока нет.</p>
          ) : (
            <table className="manager-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Название</th>
                  <th>Размеры</th>
                  <th>Допинги</th>
                  <th>Картинка</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>{item.name}</td>
                    <td>
                      {(item.sizes ?? [])
                        .map((s) => `${s.cupSizeName}: ${s.base_price}`)
                        .join(', ') || '—'}
                    </td>
                    <td>
                      {(item.toppings ?? []).map((t) => t.name).join(', ') || '—'}
                    </td>
                    <td>
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.name}
                          style={{
                            maxWidth: 64,
                            maxHeight: 64,
                            objectFit: 'cover',
                          }}
                        />
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => handleStartEdit(item)}
                      >
                        Редактировать
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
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

        {/* Форма товара */}
        <div className="manager-menu-items__form">
          <h3>
            {isEditMode
              ? `Редактирование товара #${edit.id}`
              : 'Новый товар'}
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
              Описание
              <textarea
                value={edit.description}
                onChange={handleChange('description')}
              />
            </label>
          </div>

          <div className="form-field">
            <label>
              Картинка
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
              />
            </label>
          </div>

          {/* Допинги */}
          <div className="form-field">
            <label>Допинги</label>
            {toppingOptions.length === 0 ? (
              <p style={{ fontSize: 12, color: '#6b7280' }}>
                Нет доступных допингов.
              </p>
            ) : (
              <div className="form-field__checkbox-group">
                {toppingOptions.map((t) => {
                  const checked = edit.toppingIds.includes(t.id);
                  return (
                    <label key={t.id} className="form-field__checkbox">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          const on = e.target.checked;
                          setEdit((prev) => ({
                            ...prev,
                            toppingIds: on
                              ? [...prev.toppingIds, t.id]
                              : prev.toppingIds.filter((id) => id !== t.id),
                          }));
                        }}
                      />
                      <span>{t.name}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          {/* Размеры и цены */}
          <div className="form-field">
            <label>Размеры и цены</label>

            {edit.sizes.length === 0 && (
              <p style={{ fontSize: 12, color: '#6b7280' }}>
                Размеры не заданы. Добавьте хотя бы один размер.
              </p>
            )}

            {edit.sizes.map((row, index) => (
              <div
                key={index}
                className="form-field__size-row"
              >
                <select
                  value={row.cupSizeId || ''}
                  onChange={(e) => {
                    const value = Number(e.target.value) || 0;
                    setEdit((prev) => {
                      const next = [...prev.sizes];
                      next[index] = { ...next[index], cupSizeId: value };
                      return { ...prev, sizes: next };
                    });
                  }}
                >
                  <option value="">Выберите размер</option>
                  {cupSizeOptions.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>

                <input
                  type="number"
                  step="0.01"
                  placeholder="Цена"
                  value={row.base_price}
                  onChange={(e) => {
                    const value = e.target.value;
                    setEdit((prev) => {
                      const next = [...prev.sizes];
                      next[index] = { ...next[index], base_price: value };
                      return { ...prev, sizes: next };
                    });
                  }}
                />

                <button
                  type="button"
                  onClick={() => {
                    setEdit((prev) => ({
                      ...prev,
                      sizes: prev.sizes.filter((_, i) => i !== index),
                    }));
                  }}
                >
                  ✕
                </button>
              </div>
            ))}

            <button
              type="button"
              className="form-field__add-size"
              onClick={() => {
                setEdit((prev) => ({
                  ...prev,
                  sizes: [
                    ...prev.sizes,
                    { cupSizeId: 0, base_price: '' },
                  ],
                }));
              }}
            >
              + Добавить размер
            </button>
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