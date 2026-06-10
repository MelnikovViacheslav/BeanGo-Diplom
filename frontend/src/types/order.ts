export type OrderStatusFlags = {
    isCompleted: boolean;
    isDelivered: boolean;
  };
  
  export type EmployeeOrderItemTopping = {
    id: number;
    name: string;
  };
  
  export type EmployeeOrderItem = {
    id: number;
    name: string;
    quantity: number;
    cupSizeName?: string | null;
    price: number;
    toppings: EmployeeOrderItemTopping[];
  };
  
  export type EmployeeOrder = {
    id: number;
    orderNumber: string;
    customerName: string | null;
    itemsSummary: string;
    createdAt: string;
    status: OrderStatusFlags;
    items?: EmployeeOrderItem[]; // для модалки
  };