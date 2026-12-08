export type OrderStatus = "pending" | "paid" | "shipped" | "cancelled";

export interface OrderItem {
  id: number;
  product_name: string;
  quantity: number;
  unit_price: number;
}

export interface Order {
  id: number;
  customer_name: string;
  customer_email: string;
  status: OrderStatus;
  discount_percent: number;
  subtotal: number;
  total_amount: number;
  created_at: string;
  items: OrderItem[];
}

export interface OrderSummary {
  total_orders: number;
  pending_orders: number;
  paid_orders: number;
  shipped_orders: number;
  cancelled_orders: number;
  total_revenue: number;
}

export interface CreateOrderItemInput {
  product_name: string;
  quantity: number;
  unit_price: number;
}

export interface CreateOrderInput {
  customer_name: string;
  customer_email: string;
  discount_percent: number;
  items: CreateOrderItemInput[];
}
