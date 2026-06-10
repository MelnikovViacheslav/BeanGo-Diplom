// src/pages/ProfileOrdersPage.tsx
import React, { useEffect, useState } from 'react';
import { getMyOrders, type OrderSummary } from '../api/orderApi';

export const ProfileOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await getMyOrders(); // GET /orders/me
        setOrders(data);
      } catch (e) {
        setOrders([]);
        console.error('Failed to load profile orders', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return <div className="orders-page__state">Загружаем заказы…</div>;
  }

  if (!orders.length) {
    return (
      <div className="orders-page__state">
        У вас ещё нет заказов. Когда вы оформите заказ, он появится здесь.
      </div>
    );
  }

  return (
    <section className="profile-orders">
      <h2 className="profile-orders__title">Мои заказы</h2>
      <ul className="orders-list">
        {orders.map((o) => (
          <li key={o.id} className="orders-list__item card">
            <div className="orders-list__main">
              <div className="orders-list__row">
                <span className="orders-list__id">Заказ #{o.id}</span>
                <span className="orders-list__date">
                  {new Date(o.created_at).toLocaleString()}
                </span>
              </div>

              <div className="orders-list__row">
                <span className="orders-list__label">Статус</span>
                <span className="orders-list__status">
                  {o.status_id === 1 ? 'Ожидает приготовления' : 'Готов / завершён'}
                </span>
              </div>

              <div className="orders-list__row">
                <span className="orders-list__label">Сумма</span>
                <span className="orders-list__amount">
                  {Number(o.total_amount || 0).toFixed(0)} ₽
                </span>
              </div>

              <div className="orders-list__row">
                <span className="orders-list__label">Код выдачи</span>
                <span className="orders-list__code">{o.pickup_code}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};