// src/entities/order/dto/order-summary.dto.ts
export class OrderSummaryDto {
    id!: number;
    status_id!: number;
    total_amount!: number;        // хватает number
    pickup_code!: string;
    pickup_location_id!: string;
    created_at!: Date;
  }