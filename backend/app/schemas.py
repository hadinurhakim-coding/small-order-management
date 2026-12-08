from datetime import datetime
from typing import List, Literal

from pydantic import BaseModel, ConfigDict, Field

OrderStatus = Literal["pending", "paid", "shipped", "cancelled"]


class OrderItemCreate(BaseModel):
    product_name: str = Field(..., min_length=1)
    quantity: int
    unit_price: float = Field(..., gt=0)


class OrderItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_name: str
    quantity: int
    unit_price: float


class OrderCreate(BaseModel):
    customer_name: str = Field(..., min_length=1)
    customer_email: str = Field(..., min_length=3)
    discount_percent: float = 0.0
    items: List[OrderItemCreate] = Field(..., min_length=1)


class OrderStatusUpdate(BaseModel):
    status: OrderStatus


class OrderResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    customer_name: str
    customer_email: str
    status: str
    discount_percent: float
    subtotal: float
    total_amount: float
    created_at: datetime
    items: List[OrderItemResponse]


class OrderSummary(BaseModel):
    total_orders: int
    pending_orders: int
    paid_orders: int
    shipped_orders: int
    cancelled_orders: int
    total_revenue: float
