// src/api/employeeOrders.ts
import type { EmployeeOrder, OrderStatusFlags } from '../types/order';

export async function fetchEmployeeOrders(): Promise<EmployeeOrder[]> {
  const url = 'http://localhost:3000/api/employee/orders';

  const res = await fetch(url, {
    credentials: 'include',
  });

  console.log('fetchEmployeeOrders status', res.status, res.statusText);

  if (!res.ok) {
    let text: string | null = null;
    try {
      text = await res.text();
    } catch {
      //
    }
    console.error('fetchEmployeeOrders error body:', text);
    throw new Error('Не удалось загрузить заказы');
  }

  const data = (await res.json()) as EmployeeOrder[];
  return data;
}

export async function updateOrderStatus(
  orderId: number,
  patch: Partial<OrderStatusFlags>,
): Promise<EmployeeOrder> {
  const url = `http://localhost:3000/api/employee/orders/${orderId}/status`;

  const res = await fetch(url, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(patch),
  });

  console.log('updateOrderStatus status', res.status, res.statusText);

  if (!res.ok) {
    let text: string | null = null;
    try {
      text = await res.text();
    } catch {
      //
    }
    console.error('updateOrderStatus error body:', text);
    throw new Error('Не удалось обновить статус заказа');
  }

  const data = (await res.json()) as EmployeeOrder;
  return data;
}