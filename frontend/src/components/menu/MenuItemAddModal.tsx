// src/components/menu/MenuItemAddModal.tsx
import React, { useState } from 'react';
import type { MenuItem, Topping, CupSizeOption } from '../../types/menu';

type Props = {
  item: MenuItem;
  onCancel: () => void;
  onConfirm: (
    size: CupSizeOption,
    quantity: number,
    toppings: Topping[],
  ) => void;
};

export const MenuItemAddModal: React.FC<Props> = ({
  item,
  onCancel,
  onConfirm,
}) => {
  const [selectedSizeId, setSelectedSizeId] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedToppingsIds, setSelectedToppingsIds] = useState<number[]>([]);
  const [noToppings, setNoToppings] = useState(false);

  const sizes = item.sizes || [];
  const selectedSize = sizes.find((s) => s.id === selectedSizeId) || null;

  const toggleTopping = (id: number) => {
    setNoToppings(false);
    setSelectedToppingsIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleNoToppings = () => {
    setNoToppings(true);
    setSelectedToppingsIds([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSize) return;

    const toppings = noToppings
      ? []
      : (item.toppings || []).filter((t) => selectedToppingsIds.includes(t.id));

    onConfirm(selectedSize, quantity, toppings);
  };

  const selectedToppings = noToppings
    ? []
    : (item.toppings || []).filter((t) =>
        selectedToppingsIds.includes(t.id),
      );

  const toppingsSum = selectedToppings.reduce(
    (sum, t) => sum + (Number(t.price) || 0),
    0,
  );

  const unitPrice = selectedSize ? Number(selectedSize.price) || 0 : 0;
  const total =
    unitPrice === 0 ? 0 : (unitPrice + toppingsSum) * (Number(quantity) || 0);

  const canSubmit = Boolean(selectedSize);

  return (
    <div className="modal-backdrop">
      <div className="modal card">
        <h2 className="modal__title">{item.name}</h2>

        <form className="modal__form" onSubmit={handleSubmit}>
          {/* Размер */}
          <div className="modal__section">
            <span className="modal__label">Объём</span>
            <div className="modal__chips">
              {sizes.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={
                    'chip' + (selectedSizeId === s.id ? ' chip--active' : '')
                  }
                  onClick={() => setSelectedSizeId(s.id)}
                >
                  {s.code} л · {s.price} ₽
                </button>
              ))}
            </div>
          </div>

          {/* Количество */}
          <div className="modal__section">
            <span className="modal__label">Количество</span>
            <div className="qty-control">
              <button
                type="button"
                className="qty-control__btn"
                onClick={() =>
                  setQuantity((q) => Math.max(1, q - 1))
                }
              >
                −
              </button>
              <span className="qty-control__value">{quantity}</span>
              <button
                type="button"
                className="qty-control__btn"
                onClick={() => setQuantity((q) => q + 1)}
              >
                +
              </button>
            </div>
          </div>

          {/* Допинги */}
          {item.toppings && item.toppings.length > 0 && (
            <div className="modal__section">
              <div className="modal__section-header">
                <span className="modal__label">Допинги</span>
                <button
                  type="button"
                  className={
                    'modal__link' +
                    (noToppings ? ' modal__link--active' : '')
                  }
                  onClick={handleNoToppings}
                >
                  Без допинга
                </button>
              </div>

              <div className="modal__toppings">
                {item.toppings.map((t) => (
                  <label key={t.id} className="modal__topping">
                    <input
                      type="checkbox"
                      checked={selectedToppingsIds.includes(t.id)}
                      onChange={() => toggleTopping(t.id)}
                      disabled={noToppings}
                    />
                    <div className="modal__topping-text">
                      <span>{t.name}</span>
                      <span className="modal__topping-price">
                        +{Number(t.price) || 0} ₽
                      </span>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="modal__footer">
            <button
              type="button"
              className="btn btn-outline"
              onClick={onCancel}
            >
              Отменить
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!canSubmit}
            >
              {selectedSize
                ? `В корзину · ${total.toFixed(0)} ₽`
                : 'Выберите объём'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};