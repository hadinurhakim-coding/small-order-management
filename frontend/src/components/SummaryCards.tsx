"use client";

import { OrderSummary } from "@/lib/types";

interface SummaryCardsProps {
  summary: OrderSummary | null;
  hasError?: boolean;
}

export function SummaryCards({ summary, hasError = false }: SummaryCardsProps) {
  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);

  const isLoading = !summary && !hasError;
  const hasPendingAttention = Boolean(summary && summary.pending_orders > 0);

  return (
    <section
      id="metrics"
      className="summary-section"
      aria-label="Order summary metrics"
    >
      <div className="summary-grid">
        <div className="metric-cell metric-cell-primary">
          <div className="metric-top">
            <span className="metric-label">Total Revenue</span>
            <span className="metric-code">[01/A]</span>
          </div>
          {isLoading ? (
            <span className="skeleton-bar" aria-label="Loading total revenue" />
          ) : (
            <strong className="metric-value">
              {summary ? formatCurrency(summary.total_revenue) : "Unavailable"}
            </strong>
          )}
          <div className="metric-footnote">
            <span>
              {isLoading
                ? "Fetching summary from API..."
                : summary
                  ? "Calculated order ledger total (USD)"
                  : "Summary request failed"}
            </span>
          </div>
        </div>

        <div className="metric-cell">
          <div className="metric-top">
            <span className="metric-label">Total Orders</span>
            <span className="metric-code">[01/B]</span>
          </div>
          {isLoading ? (
            <span className="skeleton-bar" aria-label="Loading total orders" />
          ) : (
            <strong className="metric-value">
              {summary ? summary.total_orders : "N/A"}
            </strong>
          )}
          <div className="metric-footnote">
            {summary ? (
              <>
                <span>Paid: {summary.paid_orders}</span>
                <span>Shipped: {summary.shipped_orders}</span>
                <span>Cancelled: {summary.cancelled_orders}</span>
              </>
            ) : (
              <span>{isLoading ? "Loading counts..." : "No counts loaded"}</span>
            )}
          </div>
        </div>

        <div
          className={`metric-cell ${
            hasPendingAttention ? "metric-cell-attention" : ""
          }`}
        >
          <div className="metric-top">
            <span className="metric-label">Pending Orders</span>
            <span className="metric-code">[01/C]</span>
          </div>
          {isLoading ? (
            <span
              className="skeleton-bar"
              aria-label="Loading pending orders"
            />
          ) : (
            <strong className="metric-value">
              {summary ? summary.pending_orders : "N/A"}
            </strong>
          )}
          <div className="metric-footnote">
            <span>
              {isLoading
                ? "Checking queue..."
                : summary
                  ? summary.pending_orders > 0
                    ? "Awaiting payment action"
                    : "Queue clear"
                  : "Queue unavailable"}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
