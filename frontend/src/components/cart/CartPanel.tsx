// src/components/cart/CartPanel.tsx
import React from 'react';
import { useCart } from './CartContext';
import { CartItem } from './CartItem';

type Props = {
  onCheckout?: () => void;
};

export const CartPanel: React.FC<Props> = ({ onCheckout }) => {
  const { items, totalPrice, clearCart } = useCart();

  const isEmpty = items.length === 0;
  const total = Number(totalPrice) || 0;

  return (
    <section className="cart-panel">
      <h1 className="cart-panel__title">Корзина</h1>

      {isEmpty && (
        <p className="cart-panel__empty">
          В вашей корзине пока ничего нет.
        </p>
      )}

      {!isEmpty && (
        <>
          <div className="cart-panel__list">
            {items.map((item) => (
              <CartItem key={item.id} item={item} />
            ))}
          </div>

          <div className="cart-panel__footer">
            <div className="cart-panel__total">
              <span>Итого:</span>
              <span className="cart-panel__total-value">
                {total.toFixed(0)} ₽
              </span>
            </div>

            <div className="cart-panel__actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={clearCart}
              >
                Очистить корзину
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={isEmpty}
                onClick={onCheckout}
              >
                Оформить заказ
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
};