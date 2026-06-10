// src/components/admin/AdminUsers.tsx
import React, { useEffect, useState } from 'react';
import { adminApi } from '../../api/adminApi'; // поправь путь, если другой

type AdminUser = {
  id: number;
  email: string | null;
  name: string | null;
  roles: string[];      // ['admin', 'manager', ...]
  is_active: boolean;
};

type EditUserState = {
  id?: number;
  email: string;
  name: string;
  roles: string[];
  is_active: boolean;
};

const emptyUser: EditUserState = {
  email: '',
  name: '',
  roles: [],
  is_active: true,
};

const allRoles = ['admin', 'manager', 'employee'] as const;

export const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [edit, setEdit] = useState<EditUserState>(emptyUser);

  const isEditMode = typeof edit.id === 'number';

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminApi.getUsers();
      setUsers(data);
    } catch (e: any) {
      console.error('loadUsers error', e);
      setError(e.message || 'Ошибка загрузки пользователей');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleStartCreate = () => {
    setEdit(emptyUser);
  };

  const handleStartEdit = (u: AdminUser) => {
    setEdit({
      id: u.id,
      email: u.email ?? '',
      name: u.name ?? '',
      roles: u.roles ?? [],
      is_active: u.is_active,
    });
  };

  const handleCancel = () => setEdit(emptyUser);

  const handleChange =
    (field: keyof EditUserState) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value =
        field === 'is_active' ? e.target.checked : e.target.value;
      setEdit((prev) => ({ ...prev, [field]: value as any }));
    };

  const handleRoleToggle = (role: string) => {
    setEdit((prev) => {
      const has = prev.roles.includes(role);
      return {
        ...prev,
        roles: has
          ? prev.roles.filter((r) => r !== role)
          : [...prev.roles, role],
      };
    });
  };

  const handleSave = async () => {
    if (!edit.email.trim()) {
      setError('Введите email пользователя');
      return;
    }

    try {
      setSaving(true);
      setError(null);

      await adminApi.saveUser({
        id: edit.id,
        email: edit.email.trim(),
        name: edit.name.trim() || null,
        roles: edit.roles,
        is_active: edit.is_active,
      });

      await loadUsers();
      setEdit(emptyUser);
    } catch (e: any) {
      console.error('handleSave error', e);
      setError(e.message || 'Ошибка сохранения пользователя');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Удалить пользователя?')) return;

    try {
      setSaving(true);
      setError(null);

      await adminApi.deleteUser(id);
      await loadUsers();
    } catch (e: any) {
      console.error('handleDelete error', e);
      setError(e.message || 'Ошибка удаления пользователя');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-users">
      <h2 className="manager-section-title">Пользователи</h2>

      {error && (
        <div className="auth-message auth-message--error">{error}</div>
      )}

      <div className="manager-menu-items__layout">
        <div className="manager-menu-items__list">
          <div className="manager-menu-items__list-header">
            <p className="manager-menu-items__list-title">Все пользователи</p>
            <button
              type="button"
              className="btn btn-small btn-outline"
              onClick={handleStartCreate}
            >
              Новый пользователь
            </button>
          </div>

          {loading ? (
            <p>Загружаем пользователей…</p>
          ) : users.length === 0 ? (
            <p>Пользователей пока нет.</p>
          ) : (
            <table className="manager-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Email</th>
                  <th>Имя</th>
                  <th>Роли</th>
                  <th>Активен</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>{u.email || '—'}</td>
                    <td>{u.name || '—'}</td>
                    <td>{u.roles?.join(', ') || '—'}</td>
                    <td>{u.is_active ? 'Да' : 'Нет'}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-small btn-outline"
                        onClick={() => handleStartEdit(u)}
                      >
                        Редактировать
                      </button>
                      <button
                        type="button"
                        className="btn btn-small btn-outline"
                        onClick={() => handleDelete(u.id)}
                        disabled={saving}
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

        <div className="manager-menu-items__form">
          <h3>
            {isEditMode
              ? `Редактирование пользователя #${edit.id}`
              : 'Новый пользователь'}
          </h3>

          <div className="form-field">
            <label>
              Email
              <input
                type="email"
                value={edit.email}
                onChange={handleChange('email')}
              />
            </label>
          </div>

          <div className="form-field">
            <label>
              Имя
              <input
                type="text"
                value={edit.name}
                onChange={handleChange('name')}
              />
            </label>
          </div>

          <div className="form-field">
            <label>Роли</label>
            <div className="form-field__checkbox-group">
              {allRoles.map((role) => {
                const checked = edit.roles.includes(role);
                const label =
                  role === 'admin'
                    ? 'Админ'
                    : role === 'manager'
                    ? 'Менеджер'
                    : 'Сотрудник';

                return (
                  <label key={role} className="form-field__checkbox">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleRoleToggle(role)}
                    />
                    <span className="form-field__checkbox-pill">
                      <span>{label}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="form-field">
            <span className="form-field__label">Статус</span>
            <button
              type="button"
              className={
                'status-toggle' + (edit.is_active ? ' status-toggle--on' : '')
              }
              onClick={() =>
                setEdit((prev) => ({ ...prev, is_active: !prev.is_active }))
              }
              disabled={saving}
            >
              <span className="status-toggle__dot" />
              <span className="status-toggle__text">
                {edit.is_active ? 'Активен' : 'Заблокирован'}
              </span>
            </button>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSave}
              disabled={saving}
            >
              {isEditMode ? 'Сохранить' : 'Создать'}
            </button>
            {isEditMode && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleCancel}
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