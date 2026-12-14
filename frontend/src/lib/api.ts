import { CreateOrderInput, Order, OrderStatus, OrderSummary } from "./types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const data = await response.json();
    if (typeof data?.detail === "string") {
      return data.detail;
    }
    if (Array.isArray(data?.detail)) {
      return data.detail
        .map((err: { loc?: string[]; msg?: string }) =>
          `${err.loc?.join(".") ?? "field"}: ${err.msg ?? "invalid"}`
        )
        .join("; ");
    }
  } catch {
    // ignore JSON parse failures
  }
  return `Request failed with status ${response.status}`;
}

export async function fetchOrders(status?: string): Promise<Order[]> {
  const url = new URL(`${API_BASE_URL}/api/orders`);
  if (status && status !== "all") {
    url.searchParams.set("order_status", status);
  }

  const response = await fetch(url.toString(), { cache: "no-store" });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  return response.json();
}

export async function fetchOrderSummary(): Promise<OrderSummary> {
  const response = await fetch(`${API_BASE_URL}/api/orders/summary`, {
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  return response.json();
}

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  const payload = {
    customer_name: input.customer_name,
    customer_email: input.customer_email,
    discount_percent: input.discount_percent,
    items: input.items.map((item) => ({
      product_name: item.product_name,
      quantity: item.quantity,
      unit_price: item.unit_price,
    })),
  };

  const response = await fetch(`${API_BASE_URL}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  return response.json();
}

export async function updateOrderStatus(
  orderId: number,
  status: OrderStatus
): Promise<Order> {
  const response = await fetch(`${API_BASE_URL}/api/orders/${orderId}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  return response.json();
}
