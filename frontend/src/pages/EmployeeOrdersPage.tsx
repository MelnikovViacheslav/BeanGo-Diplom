// src/pages/EmployeeOrdersPage.tsx
import React, { useEffect, useState } from 'react';
import { useAuth } from '../components/auth/AuthContext';
import { useNavigate } from 'react-router-dom';
import type { EmployeeOrder } from '../types/order';
import {
  fetchEmployeeOrders,
  updateOrderStatus,
} from '../api/employeeOrders';

const EmployeeOrdersPage: React.FC = () => {
  const { user, loading } = useAuth() as any;
  const navigate = useNavigate();

  const [orders, setOrders] = useState<EmployeeOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updatingIds, setUpdatingIds] = useState<number[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<EmployeeOrder | null>(
    null,
  );

  // защита по роли
  useEffect(() => {
    if (!loading) {
      if (!user) {
        navigate('/auth');
        return;
      }
      const roles: string[] = user.roles || [];
      const isEmployee =
        roles.includes('manager') || roles.includes('employee');
      if (!isEmployee) {
        navigate('/'); // или на /menu
      }
    }
  }, [user, loading, navigate]);

  // загрузка заказов
  useEffect(() => {
    if (!user) return;

    const load = async () => {
      try {
        setLoadingOrders(true);
        setError(null);
        const data = await fetchEmployeeOrders();
        setOrders(data);
      } catch (e: any) {
        console.error(e);
        setError(e.message || 'Не удалось загрузить заказы');
      } finally {
        setLoadingOrders(false);
      }
    };

    load();
  }, [user]);

  const markUpdating = (id: number, on: boolean) => {
    setUpdatingIds((prev) =>
      on ? [...prev, id] : prev.filter((x) => x !== id),
    );
  };

  const handleToggleCompleted = async (order: EmployeeOrder) => {
    try {
      markUpdating(order.id, true);
      const next = !order.status.isCompleted;

      const patch: any = { isCompleted: next };
      if (!next && order.status.isDelivered) {
        patch.isDelivered = false;
      }

      const updated = await updateOrderStatus(order.id, patch);
      setOrders((prev) =>
        prev.map((o) => (o.id === order.id ? updated : o)),
      );
    } catch (e: any) {
      console.error(e);
      setError(e.message || 'Не удалось обновить статус');
    } finally {
      markUpdating(order.id, false);
    }
  };

  const handleToggleDelivered = async (order: EmployeeOrder) => {
    if (!order.status.isCompleted) {
      return;
    }

    try {
      markUpdating(order.id, true);
      const next = !order.status.isDelivered;
      const updated = await updateOrderStatus(order.id, {
        isDelivered: next,
      });
      setOrders((prev) =>
        prev.map((o) => (o.id === order.id ? updated : o)),
      );
    } catch (e: any) {
      console.error(e);
      setError(e.message || 'Не удалось обновить статус');
    } finally {
      markUpdating(order.id, false);
    }
  };

  if (loading || loadingOrders) {
    return (
      <main className="employee-page">
        <div className="container">
          <p>Загружаем заказы…</p>
        </div>
      </main>
    );
  }

  return (
    <main className="employee-page">
      <div className="container employee-page__container">
        <header className="employee-page__header">
          <h1 className="employee-page__title">Заказы в работе</h1>
          <p className="employee-page__subtitle">
            Отмечайте выполнение и выдачу заказов.
          </p>
        </header>

        {error && (
          <div className="auth-message auth-message--error">
            {error}
          </div>
        )}

        {orders.length === 0 ? (
          <p>Сейчас нет активных заказов.</p>
        ) : (
          <div className="employee-orders-table-wrapper">
            <table className="employee-orders-table">
              <thead>
                <tr>
                  <th>№</th>
                  <th>Клиент</th>
                  <th>Состав</th>
                  <th>Создан</th>
                  <th>Выполнение</th>
                  <th>Выдача</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const isUpdating = updatingIds.includes(order.id);
                  const status = order.status;

                  const needAttention =
                    status.isCompleted && !status.isDelivered;

                  return (
                    <tr
                      key={order.id}
                      className={
                        needAttention
                          ? 'employee-orders-row employee-orders-row--attention'
                          : 'employee-orders-row'
                      }
                    >
                      <td>{order.orderNumber}</td>
                      <td>{order.customerName}</td>
                      <td>
                        <button
                          type="button"
                          className="employee-orders-link"
                          onClick={() => setSelectedOrder(order)}
                        >
                          {order.itemsSummary}
                        </button>
                      </td>
                      <td>
                        {new Date(order.createdAt).toLocaleString()}
                      </td>
                      <td>
                        <button
                          type="button"
                          className={
                            status.isCompleted
                              ? 'badge-toggle badge-toggle--on'
                              : 'badge-toggle'
                          }
                          disabled={isUpdating}
                          onClick={() => handleToggleCompleted(order)}
                        >
                          {status.isCompleted
                            ? 'Выполнен'
                            : 'Не выполнен'}
                        </button>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={
                            status.isDelivered
                              ? 'badge-toggle badge-toggle--on'
                              : 'badge-toggle'
                          }
                          disabled={
                            isUpdating || !status.isCompleted
                          }
                          onClick={() => handleToggleDelivered(order)}
                        >
                          {status.isDelivered ? 'Выдан' : 'Не выдан'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {selectedOrder && (
          <div
            className="modal-backdrop"
            onClick={() => setSelectedOrder(null)}
          >
            <div
              className="modal"
              onClick={(e) => e.stopPropagation()}
            >
              <header className="modal__header">
                <h2>Состав заказа №{selectedOrder.orderNumber}</h2>
                <button
                  type="button"
                  className="modal__close"
                  onClick={() => setSelectedOrder(null)}
                >
                  ×
                </button>
              </header>

              <div className="modal__body">
                {selectedOrder.items && selectedOrder.items.length > 0 ? (
                  <ul className="order-items-list">
                    {selectedOrder.items.map((item) => (
                      <li
                        key={item.id}
                        className="order-items-list__item"
                      >
                        <div className="order-items-list__main">
                          <span className="order-items-list__name">
                            {item.name}
                          </span>
                          {item.cupSizeName && (
                            <span className="order-items-list__size">
                              {' '}
                              ({item.cupSizeName})
                            </span>
                          )}
                          <span className="order-items-list__qty">
                            ×{item.quantity}
                          </span>
                        </div>

                        {item.toppings &&
                          item.toppings.length > 0 && (
                            <div className="order-items-list__toppings">
                              Дополнения:{' '}
                              {item.toppings
                                .map((t) => t.name)
                                .join(', ')}
                            </div>
                          )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>Состав заказа пуст.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};

export default EmployeeOrdersPage;