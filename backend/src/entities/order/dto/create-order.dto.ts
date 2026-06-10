// src/entities/order/dto/create-order.dto.ts

export class CreateOrderItemDto {
  menu_item_id!: number;
  menu_item_size_id!: number;
  cup_size_id!: number;
  quantity!: number;
  topping_ids!: number[];
}

export class CreateOrderDto {
  items!: CreateOrderItemDto[];

  // откуда забирает заказ
  pickup_location_id!: string;

  customer_name?: string | null;
  customer_phone?: string | null;
  customer_comment?: string | null;

  // сохранять ли телефон в профиле пользователя
  save_phone_to_profile?: boolean;
}