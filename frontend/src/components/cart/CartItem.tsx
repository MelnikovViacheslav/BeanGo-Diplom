// src/components/cart/CartItem.tsx
import React from 'react';
import { CartItem as CartItemType, useCart } from './CartContext';

type Props = {
  item: CartItemType;
};

export const CartItem: React.FC<Props> = ({ item }) => {
  const { changeQuantity, removeFromCart } = useCart();

  const unit = Number(item.unitPrice) || 0;
  const quantity = Number(item.quantity) || 0;
  const toppingsSum = (item.toppings ?? []).reduce(
    (sum, t) => sum + (Number(t.price) || 0),
    0,
  );
  const lineTotal = (unit + toppingsSum) * quantity;

  const handleDec = () => {
    const next = quantity - 1;
    if (next <= 0) {
      removeFromCart(item.id);
    } else {
      changeQuantity(item.id, next);
    }
  };

  const handleInc = () => {
    changeQuantity(item.id, quantity + 1);
  };

  return (
    <article className="cart-item">
      <div className="cart-item__main">
        <h2 className="cart-item__name">{item.name}</h2>

        <p className="cart-item__meta">
          Объём: {item.cupSizeCode} л ({item.cupSizeName})
          {item.toppings.length > 0 && (
            <> · Допинги: {item.toppings.map((t) => t.name).join(', ')}</>
          )}
        </p>

        <p className="cart-item__price">
          {unit.toFixed(0)} ₽
          {toppingsSum > 0 && (
            <>
              {' '}
              + допинги {toppingsSum.toFixed(0)} ₽
            </>
          )}
          {' · '}
          × {quantity} ={' '}
          <span className="cart-item__price-strong">
            {lineTotal.toFixed(0)} ₽
          </span>
        </p>
      </div>

      <div className="cart-item__controls">
        <div className="qty-control">
          <button
            type="button"
            className="qty-control__btn"
            onClick={handleDec}
          >
            −
          </button>
          <span className="qty-control__value">{quantity}</span>
          <button
            type="button"
            className="qty-control__btn"
            onClick={handleInc}
          >
            +
          </button>
        </div>

        <button
          type="button"
          className="cart-item__remove"
          onClick={() => removeFromCart(item.id)}
        >
          Удалить
        </button>
      </div>
    </article>
  );
};