"use client";

import { OrderSummary } from "@/lib/types";

interface SummaryCardsProps {
  summary: OrderSummary | null;
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);

  return (
    <section className="summary-grid" aria-label="Order summary metrics">
      <div className="card metric-card">
        <span className="metric-label">Total Orders</span>
        <strong className="metric-value">
          {summary ? summary.total_orders : "—"}
        </strong>
      </div>

      <div className="card metric-card">
        <span className="metric-label">Pending Orders</span>
        <strong className="metric-value">
          {summary ? summary.pending_orders : "—"}
        </strong>
      </div>

      <div className="card metric-card">
        <span className="metric-label">Total Revenue</span>
        <strong className="metric-value">
          {summary ? formatCurrency(summary.total_revenue) : "—"}
        </strong>
      </div>
    </section>
  );
}
