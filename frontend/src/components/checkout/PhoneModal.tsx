// src/components/checkout/PhoneModal.tsx
import React, { useState } from 'react';

type PhoneModalProps = {
  initialPhone?: string;
  onSubmit: (phone: string, saveToProfile: boolean) => void;
  onCancel: () => void;
};

export const PhoneModal: React.FC<PhoneModalProps> = ({
  initialPhone = '',
  onSubmit,
  onCancel,
}) => {
  const [phone, setPhone] = useState(initialPhone);
  const [saveToProfile, setSaveToProfile] = useState(Boolean(initialPhone));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) return;
    onSubmit(phone.trim(), saveToProfile);
  };

  return (
    <div className="modal-backdrop">
      <div className="modal card">
        <h2 className="modal__title">Контактный номер</h2>
        <form className="modal__form" onSubmit={handleSubmit}>
          <label className="modal__section">
            <span className="modal__label">Номер телефона</span>
            <input
              type="tel"
              className="input"
              placeholder="+7 999 123-45-67"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </label>

          <label className="modal__section checkbox">
            <input
              type="checkbox"
              checked={saveToProfile}
              onChange={(e) => setSaveToProfile(e.target.checked)}
            />
            <span>Сохранить в профиле</span>
          </label>

          <div className="modal__footer">
            <button
              type="button"
              className="btn btn-outline"
              onClick={onCancel}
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
  );
};