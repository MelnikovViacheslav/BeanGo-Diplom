// src/entities/auth/dto/cart.dto.ts

export class CartToppingDto {
    id!: number;
    name!: string;
    price!: number;
  }
  
  export class CartItemDto {
    id!: string;
    menuItemId!: number;
    menuItemSizeId!: number;
    cupSizeId!: number;
    cupSizeName!: string;
    cupSizeCode!: string;
    name!: string;
    unitPrice!: number;
    quantity!: number;
    toppings!: CartToppingDto[];
  }
  
  export class SaveCartDto {
    cart!: CartItemDto[];
  }