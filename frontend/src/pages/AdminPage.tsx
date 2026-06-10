// src/pages/AdminPage.tsx
import React from 'react';
import { AdminUsers } from '../components/admin/AdminUsers';
import { AdminLogs } from '../components/admin/AdminLogs';

const AdminPage: React.FC = () => {
  return (
    <div className="manager-page">
      <h1 className="manager-page__title">Администрирование</h1>

      <div className="manager-page__sections">
        <section className="manager-page__section">
          <AdminUsers />
        </section>

        <section className="manager-page__section">
          <AdminLogs />
        </section>
      </div>
    </div>
  );
};

export default AdminPage;