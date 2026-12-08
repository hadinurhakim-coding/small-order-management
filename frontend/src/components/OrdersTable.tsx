"use client";

import { Order, OrderStatus } from "@/lib/types";

interface OrdersTableProps {
  orders: Order[];
  statusFilter: string;
  loading: boolean;
  actionError: string | null;
  onFilterChange: (status: string) => void;
  onStatusChange: (orderId: number, newStatus: OrderStatus) => Promise<void>;
}

const FILTER_OPTIONS = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Paid", value: "paid" },
  { label: "Shipped", value: "shipped" },
  { label: "Cancelled", value: "cancelled" },
];

export function OrdersTable({
  orders,
  statusFilter,
  loading,
  actionError,
  onFilterChange,
  onStatusChange,
}: OrdersTableProps) {
  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);

  return (
    <section className="card">
      <div className="table-header">
        <h2 className="section-title">Orders</h2>
        <div className="filter-group" role="tablist" aria-label="Filter by status">
          {FILTER_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`filter-pill ${
                statusFilter === option.value ? "active" : ""
              }`}
              onClick={() => onFilterChange(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {actionError && <div className="alert alert-error">{actionError}</div>}

      {loading ? (
        <p className="empty-state">Loading orders...</p>
      ) : orders.length === 0 ? (
        <p className="empty-state">No orders match this filter.</p>
      ) : (
        <div className="table-wrapper">
          <table className="orders-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Discount</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>#{order.id}</td>
                  <td>
                    <div className="customer-name">{order.customer_name}</div>
                    <div className="customer-email">{order.customer_email}</div>
                  </td>
                  <td>
                    <ul className="item-list">
                      {order.items.map((item) => (
                        <li key={item.id}>
                          {item.product_name} × {item.quantity} (
                          {formatCurrency(item.unit_price)})
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td>{order.discount_percent}%</td>
                  <td>
                    <strong>{formatCurrency(order.total_amount)}</strong>
                  </td>
                  <td>
                    <span className={`badge badge-${order.status}`}>
                      {order.status}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      {order.status !== "paid" && (
                        <button
                          type="button"
                          className="btn btn-sm btn-secondary"
                          onClick={() => onStatusChange(order.id, "paid")}
                        >
                          Mark Paid
                        </button>
                      )}
                      {order.status !== "shipped" && (
                        <button
                          type="button"
                          className="btn btn-sm btn-secondary"
                          onClick={() => onStatusChange(order.id, "shipped")}
                        >
                          Mark Shipped
                        </button>
                      )}
                      {order.status !== "cancelled" && (
                        <button
                          type="button"
                          className="btn btn-sm btn-danger-outline"
                          onClick={() => onStatusChange(order.id, "cancelled")}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
