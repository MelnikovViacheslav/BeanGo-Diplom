// src/components/layout/Header.tsx
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useCart } from '../cart/CartContext';

const Header: React.FC = () => {
  const { user } = useAuth();
  const { totalCount } = useCart();
  const navigate = useNavigate();

  const profileLabel = user
    ? user.display_name || user.email || 'Профиль'
    : 'Войти';

  const handleGoToCart = () => {
    navigate('/cart');
  };

  const handleGoToMenu = () => {
    navigate('/menu');
  };

  return (
    <header className="app-header">
      <div className="container app-header__inner">
        {/* Логотип */}
        <Link to="/" className="app-header__brand">
          <div className="app-header__logo-circle">B</div>
          <div className="app-header__brand-text">
            <div className="app-header__brand-name">BeanGo</div>
            <div className="app-header__brand-tagline">кофе и выпечка</div>
          </div>
        </Link>

        {/* Навигация */}
        <nav className="app-header__nav">
          <button
            type="button"
            className="app-header__nav-link"
            onClick={handleGoToMenu}
          >
            Меню
          </button>

          <a href="#contacts" className="app-header__nav-link">
            Контакты
          </a>

          <Link to="/profile" className="app-header__profile">
            {profileLabel}
          </Link>
        </nav>

        {/* Кнопка корзины со счётчиком */}
        <button
          className="btn btn-primary app-header__cart"
          type="button"
          onClick={handleGoToCart}
        >
          Перейти к заказу
          {totalCount > 0 && (
            <span className="app-header__cart-badge">
              {totalCount > 99 ? '99+' : totalCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};

export default Header;