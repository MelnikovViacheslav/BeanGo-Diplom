// src/components/checkout/CheckoutFlow.tsx
import React, { useState } from 'react';
import { PhoneModal } from './PhoneModal';
import { LocationModal } from './LocationModal';
import type { CartItem } from '../cart/CartContext';
import {
  createOrder,
  type CreateOrderResponse,
} from '../../api/orderApi';
import { useAuth } from '../auth/AuthContext';
import { fetchMe } from '../../api/auth';

type Props = {
  user: any;
  items: CartItem[];
  onClose: () => void;
  onOrderCreated: () => void;
};

const MOCK_LOCATIONS = [
  { id: 'store_1', name: 'Кофейня на Ленина', address: 'ул. Ленина, 10' },
  { id: 'store_2', name: 'Кофейня в ТЦ', address: 'ТЦ “Город”, 2 этаж' },
];

export const CheckoutFlow: React.FC<Props> = ({
  user,
  items,
  onClose,
  onOrderCreated,
}) => {
  const { setUser } = useAuth();

  const [step, setStep] = useState<'phone' | 'location' | 'done'>(
    user?.phone ? 'location' : 'phone',
  );
  const [phone, setPhone] = useState<string>(user?.phone ?? '');
  const [savePhoneToProfile, setSavePhoneToProfile] = useState<boolean>(
    Boolean(user?.phone),
  );
  const [order, setOrder] = useState<{
    id: number;
    status_id: number;
    pickup_code: string;
    pickup_qr_payload: string;
  } | null>(null);

  const handlePhoneSubmit = (value: string, save: boolean) => {
    setPhone(value);
    setSavePhoneToProfile(save);
    setStep('location');
  };

  const handleLocationSubmit = async (locId: string) => {
    const orderItems = items.map((item) => ({
      menu_item_id: item.menuItemId,
      menu_item_size_id: item.menuItemSizeId,
      cup_size_id: item.cupSizeId,
      quantity: item.quantity,
      topping_ids: item.toppings.map((t) => t.id),
    }));

    try {
      const payload = {
        items: orderItems,
        pickup_location_id: locId,
        customer_name: null,
        customer_phone: phone || null,
        customer_comment: null,
        save_phone_to_profile: savePhoneToProfile,
      };

      const data: CreateOrderResponse = await createOrder(payload);

      setOrder({
        id: data.id,
        status_id: data.status_id,
        pickup_code: data.pickup_code,
        pickup_qr_payload: data.pickup_qr_payload,
      });
      setStep('done');
      onOrderCreated(); // очистить корзину и т.п.

      // подтянуть свежий профиль с телефоном из БД
      try {
        const me = await fetchMe();
        setUser(me);
      } catch {
        // можно повесить тост, если нужно
      }
    } catch (e) {
      // TODO: показать текст ошибки, если нужно
    }
  };

  if (step === 'phone') {
    return (
      <PhoneModal
        initialPhone={phone}
        onSubmit={handlePhoneSubmit}
        onCancel={onClose}
      />
    );
  }

  if (step === 'location') {
    return (
      <LocationModal
        locations={MOCK_LOCATIONS}
        onSubmit={handleLocationSubmit}
        onCancel={onClose}
      />
    );
  }

  // step === 'done'
  if (order) {
    return (
      <div className="modal-backdrop">
        <div className="modal card">
          <h2 className="modal__title">Заказ оформлен</h2>
          <p>Номер заказа: {order.id}</p>

          <div className="qr-placeholder">
            {/* QR по order.pickup_qr_payload */}
          </div>

          <p className="modal__pickup-code">
            Код: <strong>{order.pickup_code}</strong>
          </p>

          <div className="modal__footer">
            <button
              type="button"
              className="btn btn-primary"
              onClick={onClose}
            >
              Готово
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};