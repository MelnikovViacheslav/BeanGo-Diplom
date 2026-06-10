// src/components/cart/CartContext.tsx
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';
import type { Topping } from '../../types/menu';
import { useAuth } from '../auth/AuthContext';

export type CartTopping = {
  id: number;
  name: string;
  price: number;
};

export type CartItem = {
  id: string;
  menuItemId: number;       // menu_item_size.id
  menuItemSizeId: number;   // menu_item_size.id
  cupSizeId: number;        // cup_size.id
  cupSizeName: string;
  cupSizeCode: string;
  name: string;
  unitPrice: number;
  quantity: number;
  toppings: CartTopping[];
};

type CartContextValue = {
  items: CartItem[];
  totalCount: number;
  totalPrice: number;
  addToCart: (item: {
    menuItemId: number;
    menuItemSizeId: number;
    cupSizeId: number;
    cupSizeName: string;
    cupSizeCode: string;
    name: string;
    unitPrice: number;
    quantity: number;
    toppings: Topping[];
  }) => void;
  changeQuantity: (id: string, quantity: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

const STORAGE_KEY = 'beango_cart';

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const { user, token } = useAuth() as any;

  // логим авторизацию, чтобы видеть, есть ли user/token
  useEffect(() => {
    console.log('CartContext auth =', { user, token });
  }, [user, token]);

  // загрузка из localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        localStorage.removeItem(STORAGE_KEY);
        return;
      }

      const normalized: CartItem[] = parsed.map((i: any) => ({
        id: String(i.id ?? ''),
        menuItemId: Number(i.menuItemId ?? 0) || 0,
        menuItemSizeId: Number(i.menuItemSizeId ?? 0) || 0,
        cupSizeId: Number(i.cupSizeId ?? 0) || 0,
        cupSizeName: String(i.cupSizeName ?? ''),
        cupSizeCode: String(i.cupSizeCode ?? ''),
        name: String(i.name ?? ''),
        unitPrice: Number(i.unitPrice ?? 0) || 0,
        quantity: Number(i.quantity ?? 0) || 0,
        toppings: (i.toppings ?? []).map((t: any) => ({
          id: Number(t.id) || 0,
          name: String(t.name ?? ''),
          price: Number(t.price ?? 0) || 0,
        })),
      }));

      setItems(normalized);
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  // логим изменения items + сохраняем в localStorage
  useEffect(() => {
    console.log('Cart items changed =', items);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // noop
    }
  }, [items]);

  // загрузка корзины с бэка при появлении user (token сейчас undefined — игнорируем)
  useEffect(() => {
    if (!user) return;

    (async () => {
      try {
        const res = await fetch('/api/auth/cart', {
          method: 'GET',
          // пока без Authorization, потому что token undefined
          // headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) return;

        const data = await res.json();
        const backendItems: CartItem[] = Array.isArray(data.cart)
          ? data.cart
          : [];

        if (backendItems.length > 0) {
          console.log('Cart load from backend =', backendItems);
          setItems(backendItems);
        }
      } catch {
        // можно залогировать
      }
    })();
  }, [user]);

  // сохранение корзины на бэке при изменении
  useEffect(() => {
    if (!user) return;
    if (items.length === 0) return;

    console.log('CartEffect save triggered, user =', user, 'items =', items);

    (async () => {
      try {
        await fetch('/api/auth/cart', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            // пока без Authorization, потому что token undefined
            // Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ cart: items }),
        });
      } catch {
        // можно залогировать, но не ронять UI
      }
    })();
  }, [items, user]);

  const addToCart: CartContextValue['addToCart'] = (item) => {
    console.log('addToCart called with', item);

    setItems((prev) => {
      const id = `${item.menuItemId}-${item.menuItemSizeId}-${Date.now()}-${Math.random()
        .toString(16)
        .slice(2)}`;

      return [
        ...prev,
        {
          id,
          menuItemId: item.menuItemId,
          menuItemSizeId: item.menuItemSizeId,
          cupSizeId: item.cupSizeId,
          cupSizeName: item.cupSizeName,
          cupSizeCode: item.cupSizeCode,
          name: item.name,
          unitPrice: Number(item.unitPrice) || 0,
          quantity: Number(item.quantity) || 0,
          toppings: (item.toppings ?? []).map((t) => ({
            id: t.id,
            name: t.name,
            price: Number(t.price) || 0,
          })),
        },
      ];
    });
  };

  const changeQuantity: CartContextValue['changeQuantity'] = (id, quantity) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.id === id
            ? { ...item, quantity: Math.max(1, Number(quantity) || 1) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const removeFromCart: CartContextValue['removeFromCart'] = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart: CartContextValue['clearCart'] = () => {
    setItems([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  const totalCount = items.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0),
    0,
  );

  const totalPrice = items.reduce((sum, item) => {
    const unit = Number(item.unitPrice) || 0;
    const quantity = Number(item.quantity) || 0;
    const toppingsSum = (item.toppings ?? []).reduce(
      (acc, t) => acc + (Number(t.price) || 0),
      0,
    );
    const line = (unit + toppingsSum) * quantity;
    return sum + line;
  }, 0);

  const value: CartContextValue = {
    items,
    totalCount,
    totalPrice,
    addToCart,
    changeQuantity,
    removeFromCart,
    clearCart,
  };

  return (
    <CartContext.Provider value={value}>{children}</CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};