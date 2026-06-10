// src/types/menu.ts

// Вариант напитка с конкретным объёмом (строка из menu_item_size + cup_size)
export type CupSizeOption = {
  id: number;        // menu_item_size.id
  cupSizeId: number; // cup_size.id
  code: string;      // '0.33'
  name: string;      // 'Маленький'
  volume: number;    // 0.33
  price: number;     // цена за этот размер
};

// Допинг
export type Topping = {
  id: number;
  name: string;
  price: number;
};

// Позиция меню
export type MenuItem = {
  id: number;
  name: string;
  description: string | null;
  imageUrl: string | null;
  sizes: CupSizeOption[];
  toppings: Topping[];
};

// Категория меню (как её отдаёт backend /menu)
export type Category = {
  id: number;
  name: string;
  description: string | null;
  items: MenuItem[];
};