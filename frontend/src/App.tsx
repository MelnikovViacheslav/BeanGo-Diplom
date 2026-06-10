// src/App.tsx
import type React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import AuthPage from './pages/AuthPage';
import ProfilePage from './pages/ProfilePage';
import CartPage from './pages/CartPage';
import MenuPage from './pages/MenuPage';
import { useAuth } from './components/auth/AuthContext';
import { CartProvider } from './components/cart/CartContext';
import Layout from './components/layout/Layout';
import EmployeeOrdersPage from './pages/EmployeeOrdersPage';
import ManagerPage from './pages/ManagerPage';
import AdminPage from './pages/AdminPage';

type ProtectedRouteProps = {
  children: React.ReactNode;
  requireRole?: 'admin' | 'manager' | 'employee';
};

function ProtectedRoute({ children, requireRole }: ProtectedRouteProps) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Загрузка...</div>;
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  if (requireRole) {
    const roles: string[] = user.roles || [];
    if (!roles.includes(requireRole)) {
      // можно отправлять на 403-страницу, пока просто в профиль
      return <Navigate to="/profile" replace />;
    }
  }

  return <>{children}</>;
}

export function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <Routes>
          {/* все страницы с Header+Footer */}
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/menu" element={<MenuPage />} />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route path="/cart" element={<CartPage />} />

            {/* рабочий кабинет сотрудника */}
            <Route
              path="/employee"
              element={
                <ProtectedRoute requireRole="employee">
                  <EmployeeOrdersPage />
                </ProtectedRoute>
              }
            />

            {/* панель менеджера */}
            <Route
              path="/manager"
              element={
                <ProtectedRoute requireRole="manager">
                  <ManagerPage />
                </ProtectedRoute>
              }
            />

            {/* панель администратора */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute requireRole="admin">
                  <AdminPage />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* страница авторизации без Layout */}
          <Route path="/auth" element={<AuthPage />} />
        </Routes>
      </BrowserRouter>
    </CartProvider>
  );
}

export default App;