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
    <section className="card">
      <h2 className="section-title">Create Order</h2>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit} className="order-form">
        <div className="form-row">
          <label className="field">
            <span>Customer Name</span>
            <input
              type="text"
              required
              placeholder="e.g. Nadia Putri"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />
          </label>

          <label className="field">
            <span>Customer Email</span>
            <input
              type="email"
              required
              placeholder="e.g. nadia@example.com"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
            />
          </label>

          <label className="field field-small">
            <span>Discount (%)</span>
            <input
              type="number"
              step="0.5"
              value={discountPercent}
              onChange={(e) => setDiscountPercent(e.target.value)}
            />
          </label>
        </div>

        <div className="items-block">
          <div className="items-header">
            <span>Line Items</span>
            <button type="button" className="btn btn-secondary" onClick={addItem}>
              + Add Item
            </button>
          </div>

          {items.map((item, idx) => (
            <div key={idx} className="item-row">
              <input
                type="text"
                required
                placeholder="Product name"
                value={item.product_name}
                onChange={(e) => updateItem(idx, "product_name", e.target.value)}
              />
              <input
                type="number"
                required
                placeholder="Qty"
                value={item.quantity}
                onChange={(e) => updateItem(idx, "quantity", e.target.value)}
              />
              <input
                type="number"
                required
                step="0.01"
                min="0.01"
                placeholder="Unit Price ($)"
                value={item.unit_price || ""}
                onChange={(e) => updateItem(idx, "unit_price", e.target.value)}
              />
              {items.length > 1 && (
                <button
                  type="button"
                  className="btn btn-danger-outline"
                  onClick={() => removeItem(idx)}
                >
                  Remove
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? "Creating..." : "Create Order"}
          </button>
        </div>
      </form>
    </section>
  );
}
