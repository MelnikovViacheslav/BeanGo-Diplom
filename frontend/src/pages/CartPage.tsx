// src/pages/CartPage.tsx
import React, { useEffect, useState } from 'react';
import { useCart } from '../components/cart/CartContext';
import { useAuth } from '../components/auth/AuthContext';
import {
  createOrder,
  type CreateOrderResponse,
  type OrderSummary,
  getMyLastOrder,
} from '../api/orderApi';
import { apiClearCart } from '../api/cart';

const LOCATIONS = [
  { id: 'store_1', name: 'Кофейня на Ленина', address: 'ул. Ленина, 10' },
  { id: 'store_2', name: 'Кофейня в ТЦ', address: 'ТЦ “Город”, 2 этаж' },
];

const CartPage: React.FC = () => {
  const {
    items,
    totalCount,
    totalPrice,
    changeQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const { user, setUser } = useAuth() as any;

  const [checkoutStep, setCheckoutStep] = useState<
    'idle' | 'phone' | 'location' | 'result'
  >('idle');

  const [phoneInput, setPhoneInput] = useState<string>('');
  const [savePhone, setSavePhone] = useState<boolean>(false);

  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(
    null,
  );

  const [createdOrder, setCreatedOrder] =
    useState<CreateOrderResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [lastOrder, setLastOrder] = useState<OrderSummary | null>(null);

  useEffect(() => {
    let mounted = true;
    getMyLastOrder()
      .then((order) => {
        if (mounted) setLastOrder(order);
      })
      .catch(() => {
        if (mounted) setLastOrder(null);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleCheckoutClick = () => {
    if (items.length === 0) return;

    const profilePhone = user?.phone ?? null;

    if (!profilePhone) {
      setPhoneInput('');
      setSavePhone(false);
      setCheckoutStep('phone');
    } else {
      setPhoneInput(profilePhone);
      setSavePhone(false);
      setCheckoutStep('location');
    }
  };

  const handlePhoneSubmit: React.FormEventHandler = (e) => {
    e.preventDefault();
    if (!phoneInput.trim()) return;
    setCheckoutStep('location');
  };

  const handleLocationSubmit: React.FormEventHandler = async (e) => {
    e.preventDefault();
    if (!selectedLocationId) return;
    if (items.length === 0) return;

    setSubmitting(true);
    try {
      const orderItems = items.map((item) => ({
        menu_item_id: item.menuItemId,
        menu_item_size_id: item.menuItemSizeId,
        cup_size_id: item.cupSizeId,
        quantity: item.quantity,
        topping_ids: item.toppings.map((t) => t.id),
      }));

      const payload = {
        items: orderItems,
        pickup_location_id: selectedLocationId,
        customer_name: null,
        customer_phone: phoneInput.trim() || null,
        customer_comment: null,
        save_phone_to_profile: savePhone,
      };

      const response = await createOrder(payload);

      setCreatedOrder(response);
      clearCart();

      try {
        await apiClearCart();
      } catch {
        // не критично
      }

      setLastOrder({
        id: response.id,
        status_id: response.status_id,
        total_amount: response.total_amount,
        pickup_code: response.pickup_code,
        pickup_location_id: response.pickup_location_id,
        created_at: response.created_at,
      });

      if (savePhone && phoneInput.trim() && user) {
        setUser({
          ...user,
          phone: phoneInput.trim(),
        });
      }

      setCheckoutStep('result');
    } catch (e) {
      if (e instanceof Error) {
        alert(e.message);
      } else {
        alert('Ошибка при оформлении заказа');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const closeModals = () => {
    setCheckoutStep('idle');
    setSelectedLocationId(null);
    setCreatedOrder(null);
  };

  const goToOrders = () => {
    closeModals();
    window.location.href = '/profile/orders';
  };

  const hasItems = items.length > 0;

  return (
    <main className="cart container">
      <header className="cart__header">
        <h1 className="cart__title">Корзина</h1>
        <p className="cart__subtitle">
          Проверьте состав заказа и оформите его, когда будете готовы.
        </p>
      </header>

      {!hasItems ? (
        <div className="cart__empty">
          <p>В вашей корзине пока пусто.</p>
          <p className="cart__empty-hint">
            Перейдите в меню и добавьте любимый кофе и выпечку.
          </p>

          {lastOrder && (
            <section className="cart__last-order">
              <h2 className="cart__summary-title">Ваш последний заказ</h2>
              <p>
                Номер заказа: <strong>{lastOrder.id}</strong>
              </p>
              <p>
                Статус:{' '}
                <strong>
                  {lastOrder.status_id === 1
                    ? 'Ожидает приготовления'
                    : 'Готов / завершён'}
                </strong>
              </p>
              <p>
                Код выдачи: <strong>{lastOrder.pickup_code}</strong>
              </p>
              <p>
                Сумма: {Number(lastOrder.total_amount || 0).toFixed(0)} ₽
              </p>
            </section>
          )}
        </div>
      ) : (
        <>
          <section className="cart__content">
            <div className="cart__items">
              {items.map((item) => {
                const unit = Number(item.unitPrice) || 0;
                const quantity = Number(item.quantity) || 0;
                const toppingsSum = (item.toppings ?? []).reduce(
                  (sum, t) => sum + (Number(t.price) || 0),
                  0,
                );
                const lineTotal = (unit + toppingsSum) * quantity;

                return (
                  <article key={item.id} className="cart-item">
                    <div className="cart-item__main">
                      <h2 className="cart-item__name">{item.name}</h2>
                      <p className="cart-item__meta">
                        Объём: {item.cupSizeCode} л ({item.cupSizeName})
                        {item.toppings.length > 0 && (
                          <>
                            {' '}
                            · Допинги:{' '}
                            {item.toppings.map((t) => t.name).join(', ')}
                          </>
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
                      <div className="cart-item__qty">
                        <button
                          type="button"
                          className="cart-item__qty-btn"
                          onClick={() =>
                            changeQuantity(item.id, quantity - 1)
                          }
                          disabled={quantity <= 1}
                        >
                          −
                        </button>
                        <span className="cart-item__qty-value">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          className="cart-item__qty-btn"
                          onClick={() =>
                            changeQuantity(item.id, quantity + 1)
                          }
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
              })}
            </div>

            <aside className="cart__summary">
              <h2 className="cart__summary-title">Итого</h2>
              <div className="cart__summary-row">
                <span>Товаров</span>
                <span>{totalCount}</span>
              </div>
              <div className="cart__summary-row cart__summary-row--total">
                <span>Сумма заказа</span>
                <span>{Number(totalPrice || 0).toFixed(0)} ₽</span>
              </div>
              <button
                type="button"
                className="btn btn-primary cart__submit"
                onClick={handleCheckoutClick}
              >
                Оформить заказ
              </button>
              <button
                type="button"
                className="btn btn-outline cart__clear"
                onClick={clearCart}
              >
                Очистить корзину
              </button>
            </aside>
          </section>
        </>
      )}

      {checkoutStep === 'phone' && (
        <div className="modal-backdrop">
          <div className="modal card">
            <h2 className="modal__title">Контактный номер</h2>
            <p className="modal__subtitle">
              Мы будем использовать этот номер для уведомлений о готовности заказа.
            </p>
            <form className="modal__form" onSubmit={handlePhoneSubmit}>
              <label className="modal__section">
                <span className="modal__label">Номер телефона</span>
                <input
                  type="tel"
                  className="auth-form__input"
                  placeholder="+7 999 123-45-67"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                />
              </label>

              <label className="modal__section">
                <div className="modal__topping">
                  <input
                    type="checkbox"
                    checked={savePhone}
                    onChange={(e) => setSavePhone(e.target.checked)}
                  />
                  <div className="modal__topping-text">
                    <span>Сохранить в профиле</span>
                    <span className="modal__topping-price">
                      Чтобы не вводить номер в следующий раз
                    </span>
                  </div>
                </div>
              </label>

              <div className="modal__footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={closeModals}
                >
                  Отмена
                </button>
                <button type="submit" className="btn btn-primary">
                  Продолжить
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {checkoutStep === 'location' && (
        <div className="modal-backdrop">
          <div className="modal card">
            <h2 className="modal__title">Где заберёте заказ?</h2>
            <p className="modal__subtitle">
              Выберите удобную кофейню — мы начнём готовить, как только вы оформите заказ.
            </p>
            <form className="modal__form" onSubmit={handleLocationSubmit}>
              <div className="modal__section">
                {LOCATIONS.map((loc) => (
                  <label key={loc.id} className="modal__topping">
                    <input
                      type="radio"
                      name="location"
                      checked={selectedLocationId === loc.id}
                      onChange={() => setSelectedLocationId(loc.id)}
                    />
                    <div className="modal__topping-text">
                      <span>{loc.name}</span>
                      <span className="modal__topping-price">
                        {loc.address}
                      </span>
                    </div>
                  </label>
                ))}
              </div>

              <div className="modal__footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={closeModals}
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!selectedLocationId || submitting}
                >
                  {submitting ? 'Оформляем…' : 'Оформить заказ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {checkoutStep === 'result' && createdOrder && (
        <div className="modal-backdrop">
          <div className="modal card">
            <h2 className="modal__title">Заказ оформлен</h2>
            <p>
              Номер заказа: <strong>{createdOrder.id}</strong>
            </p>
            <p>
              Код выдачи: <strong>{createdOrder.pickup_code}</strong>
            </p>
            <p className="cart__subtitle">
              Покажите этот код бариста или отсканируйте QR‑код в приложении кофейни.
            </p>

            <div className="modal__footer">
              <button
                type="button"
                className="btn btn-outline"
                onClick={goToOrders}
              >
                Мои заказы
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={closeModals}
              >
                Готово
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default CartPage;