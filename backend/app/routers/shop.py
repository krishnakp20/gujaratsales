"""Customer cart and checkout.

The cart is found by a random token in the `gs_cart` cookie (set here, sent by
the browser through the /api proxy). Checkout turns the cart into an order:
it checks stock, copies names, prices and the address onto the order, takes
the stock off, and empties the cart. Payment for now is cash on delivery;
Razorpay comes later.
"""
import re
import secrets
from decimal import ROUND_HALF_UP, Decimal

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from ..config import settings
from ..database import get_db
from ..models import Address, Cart, CartItem, Customer, Order, OrderItem, Product, ProductVariant

router = APIRouter(prefix="/api", tags=["cart and checkout"])

COOKIE = "gs_cart"
COOKIE_DAYS = 60
MAX_QTY = 99

STATES = [
    "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh",
    "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana",
    "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep",
    "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry",
    "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand",
    "West Bengal",
]


def _money(x) -> Decimal:
    return Decimal(str(x)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def _label(v: ProductVariant) -> str:
    return " / ".join(x for x in (v.size, v.colour) if x) or v.sku


def _shipping(subtotal: Decimal) -> Decimal:
    if subtotal <= 0:
        return Decimal("0")
    free_above = _money(settings.free_shipping_above)
    if free_above > 0 and subtotal >= free_above:
        return Decimal("0")
    return _money(settings.shipping_charge)


# ---------------------------------------------------------------- cart


def _load_cart(db: Session, request: Request, for_update: bool = False) -> Cart | None:
    token = request.cookies.get(COOKIE)
    if not token:
        return None
    stmt = select(Cart).where(Cart.token == token).options(
        selectinload(Cart.items).selectinload(CartItem.variant).selectinload(ProductVariant.product)
        .selectinload(Product.images)
    )
    if for_update:
        stmt = stmt.with_for_update(of=Cart)
    return db.scalars(stmt).first()


def _get_or_make_cart(db: Session, request: Request, response: Response) -> Cart:
    cart = _load_cart(db, request)
    if cart:
        return cart
    cart = Cart(token=secrets.token_urlsafe(32))
    db.add(cart)
    db.flush()
    response.set_cookie(COOKIE, cart.token, max_age=COOKIE_DAYS * 86400, httponly=True, samesite="lax", path="/")
    return cart


def _buyable(v: ProductVariant) -> bool:
    return v.is_active and v.product.is_active


def _cart_out(cart: Cart | None) -> dict:
    items, subtotal, count, problems = [], Decimal("0"), 0, False
    for it in sorted(cart.items, key=lambda i: i.id) if cart else []:
        v = it.variant
        p = v.product
        ok = _buyable(v) and v.stock >= it.quantity
        note = None
        if not _buyable(v):
            note = "No longer on sale. Please remove it."
        elif v.stock <= 0:
            note = "Out of stock. Please remove it."
        elif v.stock < it.quantity:
            note = f"Only {v.stock} left. Please lower the quantity."
        problems = problems or not ok
        line = _money(v.price * it.quantity)
        if ok:
            subtotal += line
            count += it.quantity
        items.append({
            "variant_id": v.id, "product_name": p.name, "slug": p.slug, "option": _label(v),
            "image_url": p.images[0].url if p.images else None,
            "category_slug": p.category.slug if p.category else None,
            "price": v.price, "mrp": v.mrp, "quantity": it.quantity, "line_total": line,
            "max_quantity": max(0, min(v.stock, MAX_QTY)), "ok": ok, "note": note,
        })
    shipping = _shipping(subtotal)
    mrp_total = sum((_money(i["mrp"] * i["quantity"]) for i in items if i["ok"]), Decimal("0"))
    return {
        "items": items, "count": count, "subtotal": subtotal, "shipping_charge": shipping,
        "total": subtotal + shipping, "savings": max(Decimal("0"), mrp_total - subtotal),
        "free_shipping_above": _money(settings.free_shipping_above),
        "can_checkout": count > 0 and not problems,
        "payment_methods": ["cod"] if settings.cod_enabled else [],
    }


@router.get("/cart")
def get_cart(request: Request, db: Session = Depends(get_db)):
    return _cart_out(_load_cart(db, request))


class AddIn(BaseModel):
    variant_id: int
    quantity: int = Field(1, ge=1, le=MAX_QTY)


@router.post("/cart/items")
def add_to_cart(body: AddIn, request: Request, response: Response, db: Session = Depends(get_db)):
    v = db.get(ProductVariant, body.variant_id)
    if not v or not _buyable(v):
        raise HTTPException(404, "This item is not on sale.")
    cart = _get_or_make_cart(db, request, response)
    item = next((i for i in cart.items if i.variant_id == v.id), None)
    qty = (item.quantity if item else 0) + body.quantity
    if v.stock <= 0:
        raise HTTPException(400, "Sorry, this item is out of stock.")
    if qty > v.stock:
        raise HTTPException(400, f"Only {v.stock} in stock" + (f"; you already have {item.quantity} in your cart." if item else "."))
    qty = min(qty, MAX_QTY)
    if item:
        item.quantity = qty
    else:
        cart.items.append(CartItem(variant_id=v.id, quantity=qty))
    db.commit()
    db.expire_all()
    return _cart_out(cart)


class QtyIn(BaseModel):
    quantity: int = Field(ge=0, le=MAX_QTY)


@router.patch("/cart/items/{variant_id}")
def set_quantity(variant_id: int, body: QtyIn, request: Request, db: Session = Depends(get_db)):
    cart = _load_cart(db, request)
    item = next((i for i in cart.items if i.variant_id == variant_id), None) if cart else None
    if not item:
        raise HTTPException(404, "This item is not in your cart.")
    if body.quantity == 0:
        cart.items.remove(item)
    else:
        if body.quantity > item.variant.stock:
            raise HTTPException(400, f"Only {item.variant.stock} in stock.")
        item.quantity = body.quantity
    db.commit()
    db.expire_all()
    return _cart_out(cart)


@router.delete("/cart/items/{variant_id}")
def remove_item(variant_id: int, request: Request, db: Session = Depends(get_db)):
    cart = _load_cart(db, request)
    item = next((i for i in cart.items if i.variant_id == variant_id), None) if cart else None
    if item:
        cart.items.remove(item)
        db.commit()
        db.expire_all()
    return _cart_out(cart)


# ---------------------------------------------------------------- checkout


@router.get("/checkout/options")
def checkout_options():
    """Checkout choices; the policy pages also read the delivery charges from here."""
    return {
        "states": STATES, "payment_methods": ["cod"] if settings.cod_enabled else [],
        "shipping_charge": _money(settings.shipping_charge),
        "free_shipping_above": _money(settings.free_shipping_above),
    }


class CheckoutIn(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    phone: str
    email: str | None = Field(None, max_length=200)
    line1: str = Field(min_length=3, max_length=250)
    line2: str | None = Field(None, max_length=250)
    city: str = Field(min_length=2, max_length=100)
    state: str
    pincode: str
    gstin: str | None = None
    note: str | None = Field(None, max_length=1000)
    payment_method: str = "cod"


def _clean(body: CheckoutIn) -> CheckoutIn:
    phone = re.sub(r"\D", "", body.phone)
    if len(phone) == 12 and phone.startswith("91"):
        phone = phone[2:]
    elif len(phone) == 11 and phone.startswith("0"):
        phone = phone[1:]
    if not re.fullmatch(r"[6-9]\d{9}", phone):
        raise HTTPException(400, "Please enter a 10-digit mobile number.")
    pin = body.pincode.strip()
    if not re.fullmatch(r"[1-9]\d{5}", pin):
        raise HTTPException(400, "Please enter a 6-digit pincode.")
    if body.state not in STATES:
        raise HTTPException(400, "Please choose your state.")
    email = (body.email or "").strip().lower() or None
    if email and not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        raise HTTPException(400, "Please check your email address.")
    gstin = (body.gstin or "").strip().upper() or None
    if gstin and not re.fullmatch(r"\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]", gstin):
        raise HTTPException(400, "Please check the GST number (15 characters), or leave it empty.")
    if body.payment_method == "cod" and not settings.cod_enabled:
        raise HTTPException(400, "Cash on delivery is not available.")
    if body.payment_method != "cod":
        raise HTTPException(400, "Online payment is not available yet.")
    s = lambda x: (x or "").strip() or None  # noqa: E731
    return body.model_copy(update={
        "name": body.name.strip(), "phone": phone, "email": email, "pincode": pin, "gstin": gstin,
        "line1": body.line1.strip(), "line2": s(body.line2), "city": body.city.strip(), "note": s(body.note),
    })


def _customer(db: Session, b: CheckoutIn) -> Customer:
    c = db.scalars(select(Customer).where(Customer.phone == b.phone)).first()
    if not c:
        c = Customer(name=b.name, phone=b.phone)
        db.add(c)
    c.name = b.name
    if b.email and c.email != b.email and not db.scalars(select(Customer).where(Customer.email == b.email)).first():
        c.email = b.email
    if b.gstin:
        c.gstin = b.gstin
    db.flush()
    same = next((a for a in c.addresses if (a.line1, a.line2, a.city, a.pincode) == (b.line1, b.line2, b.city, b.pincode)), None)
    if not same:
        for a in c.addresses:
            a.is_default = False
        c.addresses.append(Address(name=b.name, phone=b.phone, line1=b.line1, line2=b.line2, city=b.city,
                                   state=b.state, pincode=b.pincode, is_default=True))
    return c


@router.post("/checkout")
def checkout(body: CheckoutIn, request: Request, db: Session = Depends(get_db)):
    b = _clean(body)
    cart = _load_cart(db, request, for_update=True)
    if not cart or not cart.items:
        raise HTTPException(400, "Your cart is empty.")

    # Lock the options being bought so two orders cannot sell the same last unit.
    ids = [i.variant_id for i in cart.items]
    variants = {v.id: v for v in db.scalars(
        select(ProductVariant).where(ProductVariant.id.in_(ids)).with_for_update()
        .execution_options(populate_existing=True)
    ).all()}
    for it in cart.items:
        v = variants.get(it.variant_id)
        if not v or not _buyable(v):
            raise HTTPException(409, f"{it.variant.product.name} ({_label(it.variant)}) is no longer on sale. Please remove it from your cart.")
        if v.stock < it.quantity:
            raise HTTPException(409, f"Only {v.stock} of {v.product.name} ({_label(v)}) left. Please update your cart.")

    c = _customer(db, b)
    o = Order(
        number="NEW-" + secrets.token_hex(6), customer_id=c.id, status="pending", payment_status="unpaid",
        payment_method=b.payment_method, gstin=b.gstin, customer_note=b.note, view_key=secrets.token_urlsafe(18),
        ship_name=b.name, ship_phone=b.phone, ship_email=b.email, ship_line1=b.line1, ship_line2=b.line2,
        ship_city=b.city, ship_state=b.state, ship_pincode=b.pincode,
    )
    subtotal = Decimal("0")
    for it in sorted(cart.items, key=lambda i: i.id):
        v = variants[it.variant_id]
        line = _money(v.price * it.quantity)
        subtotal += line
        o.items.append(OrderItem(variant_id=v.id, product_name=v.product.name, variant_label=_label(v), sku=v.sku,
                                 mrp=v.mrp, price=v.price, quantity=it.quantity, line_total=line))
        v.stock -= it.quantity
    o.subtotal = subtotal
    o.shipping_charge = _shipping(subtotal)
    o.total = subtotal + o.shipping_charge
    db.add(o)
    db.flush()
    o.number = f"GS-{o.id:06d}"
    cart.items.clear()
    db.commit()
    return {"number": o.number, "key": o.view_key}


@router.get("/orders/{number}")
def order_placed(number: str, key: str, db: Session = Depends(get_db)):
    """The order-placed page. Needs the random key from the checkout reply."""
    o = db.scalars(select(Order).where(Order.number == number).options(selectinload(Order.items))).first()
    if not o or not o.view_key or not secrets.compare_digest(o.view_key, key):
        raise HTTPException(404, "Order not found")
    return {
        "number": o.number, "created_at": o.created_at, "status": o.status, "payment_status": o.payment_status,
        "payment_method": o.payment_method, "subtotal": o.subtotal, "shipping_charge": o.shipping_charge,
        "discount": o.discount, "total": o.total, "name": o.ship_name, "phone": o.ship_phone, "email": o.ship_email,
        "address": ", ".join(x for x in (o.ship_line1, o.ship_line2, o.ship_city, o.ship_state, o.ship_pincode) if x),
        "items": [{"product_name": i.product_name, "option": i.variant_label, "price": i.price,
                   "quantity": i.quantity, "line_total": i.line_total} for i in o.items],
    }
