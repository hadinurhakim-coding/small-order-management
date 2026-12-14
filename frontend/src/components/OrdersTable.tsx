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
    <section
      id="orders-ledger"
      className="brutal-panel orders-section"
      aria-labelledby="orders-ledger-heading"
    >
      <div className="panel-bar">
        <div className="panel-heading-group">
          <span className="section-index">[03]</span>
          <h2 id="orders-ledger-heading" className="section-title">
            Orders
          </h2>
          {!loading && (
            <span className="panel-meta">({orders.length} shown)</span>
          )}
        </div>

        <div
          className="filter-group"
          role="group"
          aria-label="Filter orders by status"
        >
          {FILTER_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={statusFilter === option.value}
              className={`filter-btn ${
                statusFilter === option.value ? "active" : ""
              }`}
              onClick={() => onFilterChange(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="panel-body">
        {actionError && (
          <div className="alert alert-error" role="alert">
            <span className="alert-tag">Action Error</span>
            <span>{actionError}</span>
          </div>
        )}

        {loading ? (
          <div className="state-box" aria-live="polite">
            <p className="state-title">Loading orders...</p>
            <div className="skeleton-stack" aria-hidden="true">
              <span className="skeleton-bar skeleton-row" />
              <span className="skeleton-bar skeleton-row" />
              <span className="skeleton-bar skeleton-row" />
            </div>
          </div>
        ) : orders.length === 0 ? (
          <div className="state-box" aria-live="polite">
            <p className="state-title">
              {statusFilter === "all"
                ? "No orders recorded yet"
                : `No orders match "${statusFilter}"`}
            </p>
            <p className="state-text">
              {statusFilter === "all"
                ? "Create a new order above to populate this ledger."
                : "No records returned for the selected status filter. Reset to view all orders."}
            </p>
            {statusFilter !== "all" && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onFilterChange("all")}
              >
                Show All Orders
              </button>
            )}
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="orders-table">
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Customer</th>
                  <th scope="col">Items</th>
                  <th scope="col">Discount</th>
                  <th scope="col">Total</th>
                  <th scope="col">Status</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td data-label="ID" className="order-id">
                      #{order.id}
                    </td>
                    <td data-label="Customer">
                      <div className="customer-cell">
                        <div className="customer-name">
                          {order.customer_name}
                        </div>
                        <div className="customer-email">
                          {order.customer_email}
                        </div>
                      </div>
                    </td>
                    <td data-label="Items">
                      <ul className="item-list">
                        {order.items.map((item) => (
                          <li key={item.id}>
                            <span>{item.product_name}</span>
                            <span className="item-qty">× {item.quantity}</span>
                            <span className="item-price">
                              ({formatCurrency(item.unit_price)})
                            </span>
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td data-label="Discount" className="cell-numeric">
                      {order.discount_percent}%
                    </td>
                    <td data-label="Total" className="cell-numeric">
                      <strong className="total-amount">
                        {formatCurrency(order.total_amount)}
                      </strong>
                    </td>
                    <td data-label="Status">
                      <span className={`status-stamp status-${order.status}`}>
                        [{order.status}]
                      </span>
                    </td>
                    <td data-label="Actions" className="cell-actions">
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
                            onClick={() =>
                              onStatusChange(order.id, "cancelled")
                            }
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
      </div>
    </section>
  );
}
