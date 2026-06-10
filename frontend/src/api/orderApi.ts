// src/api/orderApi.ts
import { apiRequest } from './client';

export type CreateOrderItemPayload = {
  menu_item_id: number;
  menu_item_size_id: number;
  cup_size_id: number;
  quantity: number;
  topping_ids: number[];
};

export type CreateOrderPayload = {
  items: CreateOrderItemPayload[];
  pickup_location_id: string;
  customer_name?: string | null;
  customer_phone?: string | null;
  customer_comment?: string | null;
  save_phone_to_profile?: boolean;
};

// То, что возвращает OrderService.createOrder
export type CreateOrderResponse = {
  id: number;
  status_id: number;
  total_amount: string | number;
  pickup_code: string;
  pickup_qr_payload: string;
  pickup_location_id: string;
  customer_phone: string | null;
  created_at: string;
};

// Краткое представление заказа (для истории / последнего)
export type OrderSummary = {
  id: number;
  status_id: number;
  total_amount: string | number;
  pickup_code: string;
  pickup_location_id: string;
  created_at: string;
};

// low-level функция: шлёт уже подготовленный payload
export async function createOrder(
  payload: CreateOrderPayload,
): Promise<CreateOrderResponse> {
  return apiRequest<CreateOrderResponse>('/orders', {
    method: 'POST',
    body: payload, // без JSON.stringify
  });
}

// последний заказ текущего пользователя
export async function getMyLastOrder(): Promise<OrderSummary | null> {
  return apiRequest<OrderSummary | null>('/orders/me/last', {
    method: 'GET',
  });
}

// история заказов текущего пользователя
export async function getMyOrders(): Promise<OrderSummary[]> {
  return apiRequest<OrderSummary[]>('/orders/me', {
    method: 'GET',
  });
}