// src/pages/ManagerPage.tsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../components/auth/AuthContext';
import EmployeeOrdersPage from './EmployeeOrdersPage';
import { ManagerOrdersLogs } from '../components/manager/ManagerOrdersLogs';
import { ManagerMenuItems } from '../components/manager/ManagerMenuItems';
import { ManagerToppings } from '../components/manager/ManagerToppings';

type ManagerTab = 'orders' | 'logs' | 'menu' | 'toppings';

const ManagerPage: React.FC = () => {
  const { user, loading } = useAuth() as any;
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<ManagerTab>('orders');

  // защита по роли
  useEffect(() => {
    if (!loading) {
      if (!user) {
        navigate('/auth');
        return;
      }
      const roles: string[] = user.roles || [];
      const isManager = roles.includes('manager') || roles.includes('admin');
      if (!isManager) {
        navigate('/');
      }
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <main className="manager-page">
        <div className="container">
          <p>Загружаем панель менеджера…</p>
        </div>
      </main>
    );
  }

  return (
    <main className="manager-page">
      <div className="container manager-page__container">
        <header className="manager-page__header">
          <h1 className="manager-page__title">Панель менеджера</h1>
          <p className="manager-page__subtitle">
            Управление заказами, товарами и допингами.
          </p>
        </header>

        <nav className="manager-tabs">
          <button
            type="button"
            className={
              activeTab === 'orders'
                ? 'manager-tab manager-tab--active'
                : 'manager-tab'
            }
            onClick={() => setActiveTab('orders')}
          >
            Заказы
          </button>
          <button
            type="button"
            className={
              activeTab === 'logs'
                ? 'manager-tab manager-tab--active'
                : 'manager-tab'
            }
            onClick={() => setActiveTab('logs')}
          >
            Логи сотрудников
          </button>
          <button
            type="button"
            className={
              activeTab === 'menu'
                ? 'manager-tab manager-tab--active'
                : 'manager-tab'
            }
            onClick={() => setActiveTab('menu')}
          >
            Товары
          </button>
          <button
            type="button"
            className={
              activeTab === 'toppings'
                ? 'manager-tab manager-tab--active'
                : 'manager-tab'
            }
            onClick={() => setActiveTab('toppings')}
          >
            Допинги
          </button>
        </nav>

        <section className="manager-page__content">
          {activeTab === 'orders' && <EmployeeOrdersPage />}
          {activeTab === 'logs' && <ManagerOrdersLogs />}
          {activeTab === 'menu' && <ManagerMenuItems />}
          {activeTab === 'toppings' && <ManagerToppings />}
        </section>
      </div>
    </main>
  );
};

export default ManagerPage;