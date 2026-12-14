"use client";

import { FormEvent, useState } from "react";
import { createOrder } from "@/lib/api";
import { CreateOrderItemInput, Order } from "@/lib/types";

interface CreateOrderFormProps {
  onOrderCreated: (order: Order) => void;
}

const emptyItem = (): CreateOrderItemInput => ({
  product_name: "",
  quantity: 1,
  unit_price: 0,
});

export function CreateOrderForm({ onOrderCreated }: CreateOrderFormProps) {
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [discountPercent, setDiscountPercent] = useState("0");
  const [items, setItems] = useState<CreateOrderItemInput[]>([emptyItem()]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateItem = (
    index: number,
    field: keyof CreateOrderItemInput,
    value: string
  ) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item;
        if (field === "product_name") {
          return { ...item, product_name: value };
        }
        return { ...item, [field]: Number(value) };
      })
    );
  };

  const addItem = () => setItems((prev) => [...prev, emptyItem()]);

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const created = await createOrder({
        customer_name: customerName,
        customer_email: customerEmail,
        discount_percent: Number(discountPercent) || 0,
        items,
      });

      setCustomerName("");
      setCustomerEmail("");
      setDiscountPercent("0");
      setItems([emptyItem()]);
      onOrderCreated(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create order");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="new-order"
      className="brutal-panel brutal-panel-elevated create-section"
      aria-labelledby="create-order-heading"
    >
      <div className="panel-bar">
        <div className="panel-heading-group">
          <span className="section-index">[02]</span>
          <h2 id="create-order-heading" className="section-title">
            Create Order
          </h2>
        </div>
        <span className="panel-meta">
          {items.length} {items.length === 1 ? "line item" : "line items"}
        </span>
      </div>

      <div className="panel-body">
        {error && (
          <div className="alert alert-error" role="alert">
            <span className="alert-tag">Submit Error</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="order-form">
          <div className="form-grid">
            <div className="field">
              <label htmlFor="customer-name" className="field-label">
                Customer Name
              </label>
              <input
                id="customer-name"
                className="text-input"
                type="text"
                required
                placeholder="Customer full name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="customer-email" className="field-label">
                Customer Email
              </label>
              <input
                id="customer-email"
                className="text-input"
                type="email"
                required
                placeholder="email@example.com"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
              />
            </div>

            <div className="field field-discount">
              <label htmlFor="discount-percent" className="field-label">
                Discount (%)
              </label>
              <input
                id="discount-percent"
                className="text-input"
                type="number"
                step="0.5"
                value={discountPercent}
                onChange={(e) => setDiscountPercent(e.target.value)}
              />
            </div>
          </div>

          <div className="items-block">
            <div className="items-header">
              <h3 className="items-title">Line Items</h3>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={addItem}
              >
                + Add Item
              </button>
            </div>

            {items.map((item, idx) => (
              <div key={idx} className="item-row">
                <div className="field item-field-name">
                  <label
                    htmlFor={`item-name-${idx}`}
                    className="field-label"
                  >
                    Product #{idx + 1}
                  </label>
                  <input
                    id={`item-name-${idx}`}
                    className="text-input"
                    type="text"
                    required
                    placeholder="Product name"
                    value={item.product_name}
                    onChange={(e) =>
                      updateItem(idx, "product_name", e.target.value)
                    }
                  />
                </div>

                <div className="field">
                  <label htmlFor={`item-qty-${idx}`} className="field-label">
                    Qty
                  </label>
                  <input
                    id={`item-qty-${idx}`}
                    className="text-input"
                    type="number"
                    required
                    placeholder="Qty"
                    value={item.quantity}
                    onChange={(e) =>
                      updateItem(idx, "quantity", e.target.value)
                    }
                  />
                </div>

                <div className="field">
                  <label
                    htmlFor={`item-price-${idx}`}
                    className="field-label"
                  >
                    Unit Price ($)
                  </label>
                  <input
                    id={`item-price-${idx}`}
                    className="text-input"
                    type="number"
                    required
                    step="0.01"
                    min="0.01"
                    placeholder="0.00"
                    value={item.unit_price || ""}
                    onChange={(e) =>
                      updateItem(idx, "unit_price", e.target.value)
                    }
                  />
                </div>

                {items.length > 1 && (
                  <div className="item-remove-cell">
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      onClick={() => removeItem(idx)}
                      aria-label={`Remove line item ${idx + 1}`}
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="form-actions">
            <p className="form-note">
              Submits new order record directly to backend API.
            </p>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? "Creating..." : "Create Order"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
