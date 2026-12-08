# OrderFlow — Order Management App (Live Debugging Practice)

A small full-stack order-management application built with **Python / FastAPI** (backend) and **Next.js** (frontend), designed to simulate a 1-hour live technical debugging interview.

> **Goal:** Investigate, explain the root cause, and fix the 5 issues listed below. You do **not** need to finish all 5 within an hour—focus on clear debugging steps, explaining your reasoning out loud, and writing clean fixes.

---

## Prerequisites

Make sure the following are installed and available in your terminal:

- **Python** `3.11+`
- **Node.js** `18.18+` and **npm**
- **Git**

---

## Project Structure

```text
.
├── backend/              # FastAPI REST API + SQLite database + tests
│   ├── app/
│   │   ├── main.py       # FastAPI app, middleware, and routes
│   │   ├── database.py   # Database setup & seed data
│   │   ├── models.py     # ORM / data models
│   │   ├── schemas.py    # Pydantic request/response schemas
│   │   └── services.py   # Business logic & calculations
│   ├── tests/            # Pytest test suite
│   └── requirements.txt
├── frontend/             # Next.js (App Router) + TypeScript UI
│   ├── src/
│   │   ├── app/          # Pages & layout
│   │   ├── components/   # Order table, form, summary cards
│   │   └── lib/          # API client & shared types
│   └── package.json
└── README.md
```

---

## Getting Started

Run the backend and frontend in **two separate terminals**.

### 1. Backend (FastAPI)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

- API base URL: `http://localhost:8000`
- Interactive API docs (Swagger UI): `http://localhost:8000/docs`

To run backend tests:

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
pytest
```

### 2. Frontend (Next.js)

```powershell
cd frontend
npm install
npm run dev
```

- Web app URL: `http://localhost:3000`

---

## Issues to Investigate and Fix

Investigate each issue, identify the root cause, and implement a clean fix.

### Issue 1: Creating a new order fails from the web UI
- **Observed:** Filling out the **Create Order** form in the frontend and submitting it fails with an error, and the new order is not created.
- **Expected:** Submitting valid customer details, line items, and optional discount creates the order via the API, clears the form, and displays the new order in the orders list.

### Issue 2: Order total calculation is incorrect
- **Observed:** When an order contains items with `quantity > 1` or a percentage discount (e.g., `10%`), the calculated `total_amount` does not match the expected invoice amount.
- **Expected:**
  - `subtotal` = sum of `quantity * unit_price` across all items.
  - `total_amount` = `subtotal * (1 - discount_percent / 100)`, rounded to 2 decimal places.
  - `discount_percent` must be between `0` and `100`, and `quantity` must be at least `1`.

### Issue 3: Filtering orders by status does not work properly
- **Observed:** Selecting a status filter (`pending`, `paid`, `shipped`, or `cancelled`) in the orders dashboard either returns the wrong orders or an empty list.
- **Expected:** Selecting a status filter returns only orders matching that status (case-insensitive), and selecting **All** displays all orders.

### Issue 4: Updating order status does not reflect immediately and allows invalid transitions
- **Observed:** Changing an order's status (e.g., `pending` → `paid`, `paid` → `shipped`, or cancelling an order) either does not update the UI immediately without a full page refresh, or permits invalid state transitions (such as shipping a `cancelled` order or cancelling an already `shipped` order).
- **Expected:**
  - Allowed status transitions:
    - `pending` → `paid` or `cancelled`
    - `paid` → `shipped` or `cancelled`
    - `shipped` → *(terminal state, no further transitions)*
    - `cancelled` → *(terminal state, no further transitions)*
  - Invalid transitions return HTTP `400` with a clear error message shown in the UI.
  - Valid transitions persist in the database and update the UI immediately.

### Issue 5: Summary dashboard metrics are inaccurate and out of sync
- **Observed:** The summary cards at the top of the page (**Total Orders**, **Pending Orders**, **Total Revenue**) display inaccurate revenue totals and do not stay in sync after creating or updating an order.
- **Expected:**
  - **Total Orders** reflects the count of all orders.
  - **Pending Orders** reflects the count of orders currently in `pending` status.
  - **Total Revenue** is the sum of `total_amount` for non-cancelled orders (`pending`, `paid`, `shipped` — excluding `cancelled`).
  - Summary metrics update automatically whenever an order is created or its status changes.

---

## Interview Practice Rules

To simulate the real interview as closely as possible:
1. Set a **60-minute timer**.
2. Do **not** use AI tools (Copilot, ChatGPT, Claude, Cursor). Official docs and web search only.
3. Practice **thinking out loud**:
   - Reproduce the bug first.
   - State your hypothesis before opening files.
   - Use browser DevTools (**Network** & **Console**), FastAPI `/docs`, and server logs to verify the root cause.
   - Explain your fix and verify both manually and with tests.
