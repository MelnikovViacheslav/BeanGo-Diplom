// src/components/manager/ManagerOrdersLogs.tsx
import React, { useEffect, useState } from 'react';

type OrderLog = {
  id: number;
  user_id: number;
  order_id: number | null;
  action: string;
  from_status: string | null;
  to_status: string | null;
  created_at: string;
};

export const ManagerOrdersLogs: React.FC = () => {
  const [logs, setLogs] = useState<OrderLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(
          'http://localhost:3000/api/manager/logs/orders',
          { credentials: 'include' },
        );
        if (!res.ok) {
          throw new Error('Не удалось загрузить логи');
        }
        const data = (await res.json()) as OrderLog[];
        setLogs(data);
      } catch (e: any) {
        console.error(e);
        setError(e.message || 'Ошибка загрузки логов');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  if (loading) {
    return <p>Загружаем логи…</p>;
  }

  return (
    <div className="manager-logs">
      <h2 className="manager-section-title">Логи действий сотрудников</h2>

      {error && (
        <div className="auth-message auth-message--error">
          {error}
        </div>
      )}

      {logs.length === 0 ? (
        <p>Пока нет записей о действиях сотрудников.</p>
      ) : (
        <div className="manager-logs-table-wrapper">
          <table className="manager-logs-table">
            <thead>
              <tr>
                <th>Время</th>
                <th>ID сотрудника</th>
                <th>ID заказа</th>
                <th>Действие</th>
                <th>Статус: было → стало</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td>
                    {new Date(log.created_at).toLocaleString()}
                  </td>
                  <td>{log.user_id}</td>
                  <td>{log.order_id ?? '—'}</td>
                  <td>{log.action}</td>
                  <td>
                    {log.from_status ?? '—'} →{' '}
                    {log.to_status ?? '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};