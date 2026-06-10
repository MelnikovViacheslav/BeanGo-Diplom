// src/components/menu/MenuItemCard.tsx
import React, { useState } from 'react';
import { useCart } from '../cart/CartContext';
import type { MenuItem, Topping, CupSizeOption } from '../../types/menu';
import { MenuItemAddModal } from './MenuItemAddModal';

type Props = {
  item: MenuItem;
};

export const MenuItemCard: React.FC<Props> = ({ item }) => {
  const { addToCart } = useCart();
  const [modalOpen, setModalOpen] = useState(false);

  const handleAddClick = () => {
    setModalOpen(true);
  };

  const handleConfirm = (
    size: CupSizeOption,
    quantity: number,
    toppings: Topping[],
  ) => {
    addToCart({
      menuItemId: item.id,
      menuItemSizeId: size.id,
      cupSizeId: size.cupSizeId,
      cupSizeName: size.name,
      cupSizeCode: size.code,
      name: item.name,
      unitPrice: size.price,
      quantity,
      toppings,
    });

    setModalOpen(false);
  };

  const minPrice =
    item.sizes && item.sizes.length
      ? Math.min(...item.sizes.map((s) => s.price))
      : 0;

  return (
    <>
      <article className="menu-item-card">
        {item.imageUrl && (
          <div
            className="menu-item-card__image"
            style={{ backgroundImage: `url(${item.imageUrl})` }}
          />
        )}

        <div className="menu-item-card__body">
          <h3 className="menu-item-card__title">{item.name}</h3>
          {item.description && (
            <p className="menu-item-card__description">
              {item.description}
            </p>
          )}

          <div className="menu-item-card__bottom">
            <span className="menu-item-card__price">
              {minPrice ? `от ${minPrice.toFixed(0)} ₽` : ''}
            </span>
            <button
              type="button"
              className="btn btn-small btn-primary"
              onClick={handleAddClick}
            >
              В корзину
            </button>
          </div>
        </div>
      </article>

      {modalOpen && (
        <MenuItemAddModal
          item={item}
          onCancel={() => setModalOpen(false)}
          onConfirm={handleConfirm}
        />
      )}
    </>
  );
};