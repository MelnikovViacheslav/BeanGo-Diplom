// src/components/admin/AdminLogs.tsx
import React, { useEffect, useState } from 'react';

type AdminLog = {
  id: number;
  created_at: string;
  user_id: number | null;
  user_email: string | null;
  role: string | null;
  action: string;
  meta: any | null;
};

type LogFilters = {
  userId: string;
  role: string;
  action: string;
};

export const AdminLogs: React.FC = () => {
  const [logs, setLogs] = useState<AdminLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<LogFilters>({
    userId: '',
    role: '',
    action: '',
  });

  const loadLogs = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (filters.userId.trim()) params.set('userId', filters.userId.trim());
      if (filters.role.trim()) params.set('role', filters.role.trim());
      if (filters.action.trim()) params.set('action', filters.action.trim());

      const res = await fetch(
        `/api/admin/logs?${params.toString()}`,
        { credentials: 'include' },
      );
      if (!res.ok) throw new Error('Не удалось загрузить лог действий');
      const data = (await res.json()) as AdminLog[];
      setLogs(data);
    } catch (e: any) {
      console.error(e);
      setError(e.message || 'Ошибка загрузки лога');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const handleFilterChange =
    (field: keyof LogFilters) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setFilters((prev) => ({ ...prev, [field]: value }));
    };

  const handleApplyFilters = () => {
    loadLogs();
  };

  const formatDateTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleString();
  };

  return (
    <div className="admin-logs">
      <h2 className="manager-section-title">Лог действий сотрудников</h2>

      {error && (
        <div className="auth-message auth-message--error">{error}</div>
      )}

      <div className="manager-menu-items__layout">
        <div className="manager-menu-items__list">
          <div
            className="form-field"
            style={{ marginBottom: 12, display: 'flex', gap: 8 }}
          >
            <input
              type="text"
              placeholder="ID пользователя"
              value={filters.userId}
              onChange={handleFilterChange('userId')}
            />
            <input
              type="text"
              placeholder="Роль (manager, employee...)"
              value={filters.role}
              onChange={handleFilterChange('role')}
            />
            <input
              type="text"
              placeholder="Действие (order.create, menu.update...)"
              value={filters.action}
              onChange={handleFilterChange('action')}
            />
            <button type="button" onClick={handleApplyFilters}>
              Применить
            </button>
          </div>

          {loading ? (
            <p>Загружаем лог…</p>
          ) : logs.length === 0 ? (
            <p>Записей пока нет.</p>
          ) : (
            <table className="manager-table">
              <thead>
                <tr>
                  <th>Время</th>
                  <th>Пользователь</th>
                  <th>Роль</th>
                  <th>Действие</th>
                  <th>Детали</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td>{formatDateTime(log.created_at)}</td>
                    <td>
                      {log.user_email
                        ? `${log.user_email} (#${log.user_id})`
                        : 'Система'}
                    </td>
                    <td>{log.role || '—'}</td>
                    <td>{log.action}</td>
                    <td>
                      {log.meta ? (
                        <pre style={{ fontSize: 11, whiteSpace: 'pre-wrap' }}>
                          {JSON.stringify(log.meta, null, 2)}
                        </pre>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};