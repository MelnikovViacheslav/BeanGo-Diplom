// src/api/cart.ts

export async function apiGetCart() {
  const res = await fetch('/api/auth/cart', {
    method: 'GET',
    credentials: 'include', // если используешь куки
  });

  if (!res.ok) {
    throw new Error('Не удалось загрузить корзину');
  }

  return res.json() as Promise<{ cart: any }>;
}

export async function apiSaveCart(cart: any) {
  const res = await fetch('/api/auth/cart', {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ cart }),
  });

  if (!res.ok) {
    throw new Error('Не удалось сохранить корзину');
  }

  return res.json() as Promise<{ cart: any }>;
}

export async function apiClearCart() {
  return apiSaveCart([]);
}