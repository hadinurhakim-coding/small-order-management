"use client";

import { useEffect, useState } from "react";
import { CreateOrderForm } from "@/components/CreateOrderForm";
import { OrdersTable } from "@/components/OrdersTable";
import { SummaryCards } from "@/components/SummaryCards";
import { fetchOrders, fetchOrderSummary, updateOrderStatus } from "@/lib/api";
import { Order, OrderStatus, OrderSummary } from "@/lib/types";

export default function DashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [summary, setSummary] = useState<OrderSummary | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [loadingOrders, setLoadingOrders] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    fetchOrderSummary()
      .then(setSummary)
      .catch((err) =>
        setLoadError(
          err instanceof Error ? err.message : "Failed to load summary"
        )
      );
  }, []);

  useEffect(() => {
    let active = true;
    setLoadingOrders(true);
    setLoadError(null);

    fetchOrders(statusFilter)
      .then((data) => {
        if (active) setOrders(data);
      })
      .catch((err) => {
        if (active) {
          setLoadError(
            err instanceof Error ? err.message : "Failed to load orders"
          );
        }
      })
      .finally(() => {
        if (active) setLoadingOrders(false);
      });

    return () => {
      active = false;
    };
  }, [statusFilter]);

  const handleOrderCreated = (created: Order) => {
    if (statusFilter === "all" || statusFilter === created.status) {
      setOrders((prev) => [created, ...prev]);
    }
  };

  const handleStatusChange = async (
    orderId: number,
    newStatus: OrderStatus
  ) => {
    setActionError(null);
    try {
      const updated = await updateOrderStatus(orderId, newStatus);
      const target = orders.find((o) => o.id === orderId);
      if (target) {
        target.status = updated.status;
      }
      setOrders(orders);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to update order status"
      );
    }
  };

  return (
    <div id="top" className="page-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="site-header">
        <div className="site-header-inner">
          <div className="brand-block">
            <h1 className="brand-title">OrderFlow</h1>
            <p className="brand-subtitle">Order Management Ledger</p>
          </div>

          <nav className="header-nav" aria-label="Workspace sections">
            <a href="#metrics" className="nav-link">
              [01] Metrics
            </a>
            <a href="#new-order" className="nav-link">
              [02] Create Order
            </a>
            <a href="#orders-ledger" className="nav-link">
              [03] Orders
            </a>
          </nav>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="container">
        {loadError && (
          <div className="alert alert-error" role="alert">
            <span className="alert-tag">Error</span>
            <span>{loadError}</span>
          </div>
        )}

        <SummaryCards summary={summary} hasError={Boolean(loadError)} />

        <CreateOrderForm onOrderCreated={handleOrderCreated} />

        <OrdersTable
          orders={orders}
          statusFilter={statusFilter}
          loading={loadingOrders}
          actionError={actionError}
          onFilterChange={setStatusFilter}
          onStatusChange={handleStatusChange}
        />
      </main>

      <footer className="site-footer">
        <div className="site-footer-inner">
          <span>OrderFlow Dispatch Console</span>
          <a href="#top" className="footer-top-link">
            Back to top
          </a>
        </div>
      </footer>
    </div>
  );
}
