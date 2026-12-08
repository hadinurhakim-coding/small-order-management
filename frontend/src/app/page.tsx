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
    <main className="container">
      <header className="page-header">
        <h1>OrderFlow</h1>
        <p>Order Management Dashboard</p>
      </header>

      {loadError && <div className="alert alert-error">{loadError}</div>}

      <SummaryCards summary={summary} />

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
  );
}
