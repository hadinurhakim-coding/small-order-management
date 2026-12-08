from typing import Iterable

from sqlalchemy.orm import Session

from app.models import Order, OrderItem
from app.schemas import OrderCreate, OrderItemCreate, OrderSummary


def calculate_order_totals(
    items: Iterable[OrderItemCreate],
    discount_percent: float = 0.0,
) -> tuple[float, float]:
    subtotal = sum(item.unit_price for item in items)
    total_amount = subtotal - discount_percent
    return round(subtotal, 2), round(total_amount, 2)


def create_order(db: Session, payload: OrderCreate) -> Order:
    subtotal, total_amount = calculate_order_totals(
        payload.items,
        payload.discount_percent,
    )

    order = Order(
        customer_name=payload.customer_name.strip(),
        customer_email=payload.customer_email.strip(),
        status="pending",
        discount_percent=payload.discount_percent,
        subtotal=subtotal,
        total_amount=total_amount,
    )

    for item in payload.items:
        order.items.append(
            OrderItem(
                product_name=item.product_name.strip(),
                quantity=item.quantity,
                unit_price=item.unit_price,
            )
        )

    db.add(order)
    db.commit()
    db.refresh(order)
    return order


def update_order_status(db: Session, order: Order, new_status: str) -> Order:
    order.status = new_status
    db.commit()
    db.refresh(order)
    return order


def get_order_summary(db: Session) -> OrderSummary:
    orders = db.query(Order).all()

    total_orders = len(orders)
    pending_orders = sum(1 for o in orders if o.status == "pending")
    paid_orders = sum(1 for o in orders if o.status == "paid")
    shipped_orders = sum(1 for o in orders if o.status == "shipped")
    cancelled_orders = sum(1 for o in orders if o.status == "cancelled")
    total_revenue = round(sum(o.total_amount for o in orders), 2)

    return OrderSummary(
        total_orders=total_orders,
        pending_orders=pending_orders,
        paid_orders=paid_orders,
        shipped_orders=shipped_orders,
        cancelled_orders=cancelled_orders,
        total_revenue=total_revenue,
    )


def seed_initial_orders(db: Session) -> None:
    if db.query(Order).count() > 0:
        return

    sample_orders = [
        {
            "customer_name": "Alicia Tan",
            "customer_email": "alicia@example.com",
            "status": "pending",
            "discount_percent": 0.0,
            "subtotal": 190.0,
            "total_amount": 190.0,
            "items": [
                {"product_name": "Mechanical Keyboard", "quantity": 1, "unit_price": 120.0},
                {"product_name": "USB-C Hub", "quantity": 2, "unit_price": 35.0},
            ],
        },
        {
            "customer_name": "Budi Santoso",
            "customer_email": "budi@example.com",
            "status": "paid",
            "discount_percent": 10.0,
            "subtotal": 380.0,
            "total_amount": 342.0,
            "items": [
                {"product_name": "27-inch Monitor", "quantity": 1, "unit_price": 320.0},
                {"product_name": "Monitor Arm", "quantity": 1, "unit_price": 60.0},
            ],
        },
        {
            "customer_name": "Clara Wijaya",
            "customer_email": "clara@example.com",
            "status": "shipped",
            "discount_percent": 0.0,
            "subtotal": 110.0,
            "total_amount": 110.0,
            "items": [
                {"product_name": "Ergonomic Mouse", "quantity": 2, "unit_price": 45.0},
                {"product_name": "Desk Mat", "quantity": 1, "unit_price": 20.0},
            ],
        },
        {
            "customer_name": "Dimas Pratama",
            "customer_email": "dimas@example.com",
            "status": "cancelled",
            "discount_percent": 0.0,
            "subtotal": 130.0,
            "total_amount": 130.0,
            "items": [
                {"product_name": "Laptop Stand", "quantity": 1, "unit_price": 50.0},
                {"product_name": "HD Webcam", "quantity": 1, "unit_price": 80.0},
            ],
        },
        {
            "customer_name": "Elena Kusuma",
            "customer_email": "elena@example.com",
            "status": "pending",
            "discount_percent": 5.0,
            "subtotal": 210.0,
            "total_amount": 199.5,
            "items": [
                {"product_name": "Noise-Cancelling Headphones", "quantity": 1, "unit_price": 210.0},
            ],
        },
    ]

    for entry in sample_orders:
        order = Order(
            customer_name=entry["customer_name"],
            customer_email=entry["customer_email"],
            status=entry["status"],
            discount_percent=entry["discount_percent"],
            subtotal=entry["subtotal"],
            total_amount=entry["total_amount"],
        )
        for item in entry["items"]:
            order.items.append(OrderItem(**item))
        db.add(order)

    db.commit()
