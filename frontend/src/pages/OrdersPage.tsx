// src/pages/OrdersPage.tsx
import React, { useEffect, useState } from 'react';
import { useAuth } from '../components/auth/AuthContext';
import { getMyOrders, type OrderSummary } from '../api/orderApi';

const OrdersPage: React.FC = () => {
  const { user } = useAuth() as any;
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    getMyOrders()
      .then(setOrders)
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <main className="auth-page">
        <div className="container auth-page__container">
          <section className="auth-card">
            <h1 className="auth-card__title">История заказов</h1>
            <p className="auth-card__subtitle">
              Войдите в аккаунт, чтобы видеть свои прошлые заказы и любимые
              комбинации напитков.
            </p>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="orders-page">
      <div className="container">
        <header className="orders-page__header">
          <h1 className="orders-page__title">История заказов</h1>
          <p className="orders-page__subtitle">
            Здесь собраны все ваши оформленные заказы BeanGo.
          </p>
        </header>

        {loading && (
          <div className="orders-page__state">Загружаем заказы…</div>
        )}

        {!loading && orders.length === 0 && (
          <div className="orders-page__state">
            У вас пока нет оформленных заказов. Когда вы сделаете заказ,
            он появится здесь.
          </div>
        )}

        {!loading && orders.length > 0 && (
          <ul className="orders-list">
            {orders.map((order) => (
              <li key={order.id} className="orders-list__item card">
                <div className="orders-list__main">
                  <div className="orders-list__row">
                    <span className="orders-list__id">
                      Заказ #{order.id}
                    </span>
                    <span className="orders-list__date">
                      {new Date(order.created_at).toLocaleString()}
                    </span>
                  </div>

                  <div className="orders-list__row">
                    <span className="orders-list__label">Статус</span>
                    <span className="orders-list__status">
                      {order.status_id === 1
                        ? 'Ожидает приготовления'
                        : 'Готов / завершён'}
                    </span>
                  </div>

                  <div className="orders-list__row">
                    <span className="orders-list__label">Сумма</span>
                    <span className="orders-list__amount">
                      {Number(order.total_amount || 0).toFixed(0)} ₽
                    </span>
                  </div>

                  <div className="orders-list__row">
                    <span className="orders-list__label">Код выдачи</span>
                    <span className="orders-list__code">
                      {order.pickup_code}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
};

export default OrdersPage;