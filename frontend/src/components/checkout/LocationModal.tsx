// src/components/checkout/LocationModal.tsx
import React, { useState } from 'react';

type Location = {
  id: string;
  name: string;
  address: string;
};

type LocationModalProps = {
  locations: Location[];
  onSubmit: (locationId: string) => void;
  onCancel: () => void;
};

export const LocationModal: React.FC<LocationModalProps> = ({
  locations,
  onSubmit,
  onCancel,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) return;
    onSubmit(selectedId);
  };

  return (
    <div className="modal-backdrop">
      <div className="modal card">
        <h2 className="modal__title">Где заберёте заказ?</h2>
        <form onSubmit={handleSubmit} className="modal__form">
          <div className="modal__section">
            {locations.map((loc) => (
              <label key={loc.id} className="modal__topping">
                <input
                  type="radio"
                  name="location"
                  checked={selectedId === loc.id}
                  onChange={() => setSelectedId(loc.id)}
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
              onClick={onCancel}
            >
              Отмена
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!selectedId}
            >
              Оформить заказ
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};