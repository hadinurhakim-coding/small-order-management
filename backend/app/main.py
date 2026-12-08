from contextlib import asynccontextmanager
from typing import List, Optional

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.database import Base, SessionLocal, engine, get_db
from app.models import Order
from app.schemas import OrderCreate, OrderResponse, OrderStatusUpdate, OrderSummary
from app.services import (
    create_order,
    get_order_summary,
    seed_initial_orders,
    update_order_status,
)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_initial_orders(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="OrderFlow API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.get("/api/orders/summary", response_model=OrderSummary)
def read_order_summary(db: Session = Depends(get_db)):
    return get_order_summary(db)


@app.get("/api/orders", response_model=List[OrderResponse])
def list_orders(
    status: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(Order)
    if status:
        query = query.filter(Order.status == status)
    return query.order_by(Order.id.desc()).all()


@app.get("/api/orders/{order_id}", response_model=OrderResponse)
def get_order(order_id: int, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order


@app.post("/api/orders", response_model=OrderResponse, status_code=201)
def create_new_order(payload: OrderCreate, db: Session = Depends(get_db)):
    return create_order(db, payload)


@app.patch("/api/orders/{order_id}/status", response_model=OrderResponse)
def patch_order_status(
    order_id: int,
    payload: OrderStatusUpdate,
    db: Session = Depends(get_db),
):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return update_order_status(db, order, payload.status)
