"""Admin panel API. Every route except /login needs a signed-in admin."""
import re
from datetime import datetime, timedelta, timezone
from decimal import Decimal

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
from sqlalchemy import func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from .. import photos, upi
from ..config import settings
from ..database import get_db
from ..models import (
    AdminUser, Category, Customer, GalleryPhoto, Order, Product, ProductImage, ProductVariant,
)
from ..security import check_password, current_admin, make_token

router = APIRouter(prefix="/api/admin", tags=["admin"])
auth = [Depends(current_admin)]

ORDER_STATUSES = ["pending", "paid", "packed", "shipped", "delivered", "cancelled", "returned"]
PAYMENT_STATUSES = ["unpaid", "to_check", "paid", "failed", "refunded"]


def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:200] or "item"


def _commit(db: Session, what: str):
    try:
        db.commit()
    except IntegrityError as e:
        db.rollback()
        msg = str(e.orig)
        if "slug" in msg:
            raise HTTPException(400, f"Another {what} already uses this web address (slug).")
        if "sku" in msg:
            raise HTTPException(400, "Another product option already uses this SKU.")
        raise HTTPException(400, f"Could not save {what}.")


# ---------------------------------------------------------------- sign-in


class LoginIn(BaseModel):
    email: str
    password: str


@router.post("/login")
def login(body: LoginIn, db: Session = Depends(get_db)):
    admin = db.scalars(select(AdminUser).where(AdminUser.email == body.email.lower().strip())).first()
    if not admin or not admin.is_active or not check_password(body.password, admin.password_hash):
        raise HTTPException(401, "Wrong email or password")
    admin.last_login_at = datetime.now(timezone.utc)
    db.commit()
    return {"token": make_token(admin.id), "name": admin.name, "email": admin.email}


@router.get("/me")
def me(admin: AdminUser = Depends(current_admin)):
    return {"name": admin.name, "email": admin.email}


# ---------------------------------------------------------------- dashboard


@router.get("/stats", dependencies=auth)
def stats(db: Session = Depends(get_db)):
    today = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    month = today.replace(day=1)
    paid = Order.payment_status == "paid"

    def scalar(stmt):
        return db.scalar(stmt) or 0

    recent = db.scalars(select(Order).order_by(Order.created_at.desc()).limit(8)).all()
    low = db.execute(
        select(ProductVariant, Product.name)
        .join(Product)
        .where(ProductVariant.is_active.is_(True), Product.is_active.is_(True), ProductVariant.stock <= 5)
        .order_by(ProductVariant.stock, Product.name)
        .limit(8)
    ).all()
    return {
        "products": scalar(select(func.count()).select_from(Product).where(Product.is_active.is_(True))),
        "customers": scalar(select(func.count()).select_from(Customer)),
        "orders_today": scalar(select(func.count()).select_from(Order).where(Order.created_at >= today)),
        "orders_pending": scalar(select(func.count()).select_from(Order)
                                 .where(Order.status.in_(["pending", "paid", "packed"]))),
        "payments_to_check": scalar(select(func.count()).select_from(Order)
                                    .where(Order.payment_status == "to_check", Order.status != "cancelled")),
        "sales_today": scalar(select(func.sum(Order.total)).where(paid, Order.created_at >= today)),
        "sales_month": scalar(select(func.sum(Order.total)).where(paid, Order.created_at >= month)),
        "recent_orders": [_order_row(o) for o in recent],
        "low_stock": [
            {"product_id": v.product_id, "product": name, "option": _variant_label(v), "sku": v.sku, "stock": v.stock}
            for v, name in low
        ],
    }


# ---------------------------------------------------------------- categories


class CategoryIn(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    slug: str | None = None
    description: str | None = None
    image_url: str | None = None
    sort_order: int = 0
    is_active: bool = True


def _cat_out(c: Category, count: int = 0):
    return {"id": c.id, "name": c.name, "slug": c.slug, "description": c.description,
            "image_url": c.image_url, "sort_order": c.sort_order, "is_active": c.is_active,
            "product_count": count}


@router.get("/categories", dependencies=auth)
def list_categories(db: Session = Depends(get_db)):
    counts = dict(db.execute(select(Product.category_id, func.count()).group_by(Product.category_id)).all())
    cats = db.scalars(select(Category).order_by(Category.sort_order, Category.name)).all()
    return [_cat_out(c, counts.get(c.id, 0)) for c in cats]


@router.post("/categories", dependencies=auth)
def create_category(body: CategoryIn, db: Session = Depends(get_db)):
    c = Category(**body.model_dump(exclude={"slug"}), slug=slugify(body.slug or body.name))
    db.add(c)
    _commit(db, "category")
    return _cat_out(c)


@router.put("/categories/{cid}", dependencies=auth)
def update_category(cid: int, body: CategoryIn, db: Session = Depends(get_db)):
    c = db.get(Category, cid) or _404("Category")
    for k, v in body.model_dump(exclude={"slug"}).items():
        setattr(c, k, v)
    c.slug = slugify(body.slug or body.name)
    _commit(db, "category")
    return _cat_out(c)


@router.delete("/categories/{cid}", dependencies=auth)
def delete_category(cid: int, db: Session = Depends(get_db)):
    c = db.get(Category, cid) or _404("Category")
    if db.scalar(select(func.count()).select_from(Product).where(Product.category_id == cid)):
        raise HTTPException(400, "This category has products. Move or delete them first, or hide the category.")
    db.delete(c)
    db.commit()
    return {"ok": True}


# ---------------------------------------------------------------- gallery


@router.post("/photos", dependencies=auth)
def upload_photo(file: UploadFile = File(...)):
    """Save a shop photo; the reply has its link, used like any pasted link."""
    limit = settings.photo_max_kb * 1024
    data = file.file.read(limit + 1)
    if len(data) > limit:
        raise HTTPException(400, f"The photo is too big (up to {settings.photo_max_kb} KB).")
    ext = upi.image_ext(data)
    if not ext:
        raise HTTPException(400, "The photo must be a JPG, PNG or WebP picture.")
    try:
        return {"url": photos.save(data, ext)}
    except OSError:
        raise HTTPException(500, "The server could not save the photo. Please check the uploads folder.")


class GalleryIn(BaseModel):
    url: str = Field(min_length=8, max_length=500)
    caption: str | None = Field(default=None, max_length=200)
    sort_order: int = 0
    is_active: bool = True


def _photo_out(g: GalleryPhoto):
    return {"id": g.id, "url": g.url, "caption": g.caption, "sort_order": g.sort_order, "is_active": g.is_active}


@router.get("/gallery", dependencies=auth)
def list_gallery(db: Session = Depends(get_db)):
    rows = db.scalars(select(GalleryPhoto).order_by(GalleryPhoto.sort_order, GalleryPhoto.id)).all()
    return [_photo_out(g) for g in rows]


@router.post("/gallery", dependencies=auth)
def create_photo(body: GalleryIn, db: Session = Depends(get_db)):
    g = GalleryPhoto(**body.model_dump())
    g.url = g.url.strip()
    db.add(g)
    _commit(db, "photo")
    return _photo_out(g)


@router.put("/gallery/{gid}", dependencies=auth)
def update_photo(gid: int, body: GalleryIn, db: Session = Depends(get_db)):
    g = db.get(GalleryPhoto, gid) or _404("Photo")
    for k, v in body.model_dump().items():
        setattr(g, k, v)
    g.url = g.url.strip()
    _commit(db, "photo")
    return _photo_out(g)


@router.delete("/gallery/{gid}", dependencies=auth)
def delete_photo(gid: int, db: Session = Depends(get_db)):
    g = db.get(GalleryPhoto, gid) or _404("Photo")
    db.delete(g)
    db.commit()
    return {"ok": True}


# ---------------------------------------------------------------- products


class VariantIn(BaseModel):
    id: int | None = None
    sku: str = Field(min_length=1, max_length=60)
    size: str | None = None
    colour: str | None = None
    mrp: Decimal = Field(ge=0)
    price: Decimal = Field(ge=0)
    stock: int = 0
    weight_grams: int | None = None
    is_active: bool = True


class ImageIn(BaseModel):
    url: str = Field(min_length=1, max_length=500)
    alt: str | None = None


class ProductIn(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    slug: str | None = None
    category_id: int | None = None
    short_description: str | None = None
    description: str | None = None
    meta_title: str | None = None
    meta_description: str | None = None
    hsn_code: str | None = None
    gst_rate: Decimal = Decimal("18")
    is_active: bool = True
    is_featured: bool = False
    sort_order: int = 0
    variants: list[VariantIn] = []
    images: list[ImageIn] = []


def _variant_label(v: ProductVariant) -> str:
    return " / ".join(x for x in (v.size, v.colour) if x) or v.sku


def _product_row(p: Product):
    live = [v for v in p.variants if v.is_active]
    prices = [v.price for v in live]
    return {
        "id": p.id, "name": p.name, "slug": p.slug, "category": p.category.name if p.category else None,
        "category_id": p.category_id, "is_active": p.is_active, "is_featured": p.is_featured,
        "variant_count": len(live), "stock": sum(v.stock for v in live),
        "price_min": min(prices) if prices else None, "price_max": max(prices) if prices else None,
        "image_url": p.images[0].url if p.images else None,
        "updated_at": p.updated_at,
    }


def _product_full(p: Product):
    return {
        **_product_row(p),
        "short_description": p.short_description, "description": p.description,
        "meta_title": p.meta_title, "meta_description": p.meta_description,
        "hsn_code": p.hsn_code, "gst_rate": p.gst_rate, "sort_order": p.sort_order,
        "variants": [
            {"id": v.id, "sku": v.sku, "size": v.size, "colour": v.colour, "mrp": v.mrp, "price": v.price,
             "stock": v.stock, "weight_grams": v.weight_grams, "is_active": v.is_active}
            for v in p.variants
        ],
        "images": [{"url": i.url, "alt": i.alt} for i in p.images],
    }


def _load_product(db: Session, pid: int) -> Product:
    p = db.scalars(
        select(Product).where(Product.id == pid)
        .options(selectinload(Product.variants), selectinload(Product.images), selectinload(Product.category))
    ).first()
    return p or _404("Product")


@router.get("/products", dependencies=auth)
def list_products(q: str | None = None, category_id: int | None = None, status: str | None = None,
                  db: Session = Depends(get_db)):
    stmt = (select(Product)
            .options(selectinload(Product.variants), selectinload(Product.images), selectinload(Product.category))
            .order_by(Product.sort_order, Product.name))
    if q:
        like = f"%{q.strip()}%"
        stmt = stmt.where(or_(Product.name.ilike(like),
                              Product.id.in_(select(ProductVariant.product_id).where(ProductVariant.sku.ilike(like)))))
    if category_id:
        stmt = stmt.where(Product.category_id == category_id)
    if status == "active":
        stmt = stmt.where(Product.is_active.is_(True))
    elif status == "hidden":
        stmt = stmt.where(Product.is_active.is_(False))
    return [_product_row(p) for p in db.scalars(stmt).all()]


@router.get("/products/{pid}", dependencies=auth)
def get_product(pid: int, db: Session = Depends(get_db)):
    return _product_full(_load_product(db, pid))


def _apply_product(p: Product, body: ProductIn):
    for k in ("name", "category_id", "short_description", "description", "meta_title", "meta_description",
              "hsn_code", "gst_rate", "is_active", "is_featured", "sort_order"):
        setattr(p, k, getattr(body, k))
    p.slug = slugify(body.slug or body.name)

    existing = {v.id: v for v in p.variants}
    keep = []
    for i, vin in enumerate(body.variants):
        v = existing.get(vin.id) if vin.id else None
        if v is None:
            v = ProductVariant()
        for k in ("size", "colour", "mrp", "price", "stock", "weight_grams", "is_active"):
            setattr(v, k, getattr(vin, k))
        v.sku = vin.sku.strip()
        v.size = (vin.size or "").strip() or None
        v.colour = (vin.colour or "").strip() or None
        v.sort_order = i
        keep.append(v)
    p.variants = keep

    p.images = [ProductImage(url=im.url.strip(), alt=im.alt, sort_order=i) for i, im in enumerate(body.images)]


def _check_product(body: ProductIn):
    skus = [v.sku.strip().lower() for v in body.variants]
    if len(skus) != len(set(skus)):
        raise HTTPException(400, "Two options have the same SKU.")
    for v in body.variants:
        if v.price > v.mrp:
            raise HTTPException(400, f"Option {v.sku}: offer price is more than MRP.")


@router.post("/products", dependencies=auth)
def create_product(body: ProductIn, db: Session = Depends(get_db)):
    _check_product(body)
    p = Product()
    _apply_product(p, body)
    db.add(p)
    _commit(db, "product")
    return _product_full(_load_product(db, p.id))


@router.put("/products/{pid}", dependencies=auth)
def update_product(pid: int, body: ProductIn, db: Session = Depends(get_db)):
    _check_product(body)
    p = _load_product(db, pid)
    # Remove dropped options first, so a new option can reuse a removed SKU.
    wanted = {v.id for v in body.variants if v.id}
    for v in [v for v in p.variants if v.id not in wanted]:
        p.variants.remove(v)
    db.flush()
    _apply_product(p, body)
    _commit(db, "product")
    db.expire_all()
    return _product_full(_load_product(db, pid))


@router.delete("/products/{pid}", dependencies=auth)
def delete_product(pid: int, db: Session = Depends(get_db)):
    """Past orders keep their copy of the name and price, so deleting is safe."""
    db.delete(_load_product(db, pid))
    db.commit()
    return {"ok": True}


# ---------------------------------------------------------------- orders


def _order_row(o: Order):
    return {"id": o.id, "number": o.number, "created_at": o.created_at, "name": o.ship_name,
            "phone": o.ship_phone, "city": o.ship_city, "status": o.status,
            "payment_status": o.payment_status, "payment_method": o.payment_method, "total": o.total}


@router.get("/orders", dependencies=auth)
def list_orders(status: str | None = None, q: str | None = None, days: int | None = None,
                payment: str | None = None, db: Session = Depends(get_db)):
    stmt = select(Order).order_by(Order.created_at.desc()).limit(500)
    if status:
        stmt = stmt.where(Order.status == status)
    if payment:
        stmt = stmt.where(Order.payment_status == payment)
        if payment == "to_check":  # oldest first: the customer has waited longest
            stmt = stmt.order_by(None).order_by(Order.upi_sent_at)
    if q:
        like = f"%{q.strip()}%"
        stmt = stmt.where(or_(Order.number.ilike(like), Order.ship_name.ilike(like), Order.ship_phone.ilike(like)))
    if days:
        stmt = stmt.where(Order.created_at >= datetime.now(timezone.utc) - timedelta(days=days))
    return {"statuses": ORDER_STATUSES, "orders": [_order_row(o) for o in db.scalars(stmt).all()]}


@router.get("/orders/{oid}", dependencies=auth)
def get_order(oid: int, db: Session = Depends(get_db)):
    o = db.scalars(select(Order).where(Order.id == oid).options(selectinload(Order.items))).first() or _404("Order")
    return {
        **_order_row(o),
        "statuses": ORDER_STATUSES, "payment_statuses": PAYMENT_STATUSES,
        "customer_id": o.customer_id, "email": o.ship_email,
        "address": ", ".join(x for x in (o.ship_line1, o.ship_line2, o.ship_city, o.ship_state, o.ship_pincode) if x),
        "gstin": o.gstin, "subtotal": o.subtotal, "shipping_charge": o.shipping_charge, "discount": o.discount,
        "razorpay_order_id": o.razorpay_order_id, "razorpay_payment_id": o.razorpay_payment_id,
        "upi_utr": o.upi_utr, "upi_sent_at": o.upi_sent_at, "has_proof": bool(upi.proof_path(o.upi_proof)),
        "payment_note": o.payment_note,
        "courier_name": o.courier_name, "awb_code": o.awb_code, "note": o.note, "customer_note": o.customer_note,
        "items": [{"product_name": i.product_name, "variant_label": i.variant_label, "sku": i.sku,
                   "mrp": i.mrp, "price": i.price, "quantity": i.quantity, "line_total": i.line_total}
                  for i in o.items],
    }


class OrderUpdate(BaseModel):
    status: str | None = None
    payment_status: str | None = None
    courier_name: str | None = None
    awb_code: str | None = None
    note: str | None = None


@router.patch("/orders/{oid}", dependencies=auth)
def update_order(oid: int, body: OrderUpdate, db: Session = Depends(get_db)):
    o = db.scalars(select(Order).where(Order.id == oid).options(selectinload(Order.items))
                   .with_for_update(of=Order)).first() or _404("Order")
    if body.status is not None and body.status not in ORDER_STATUSES:
        raise HTTPException(400, "Unknown order status")
    # Cancelling puts the stock back; un-cancelling takes it off again.
    if body.status is not None and (body.status == "cancelled") != (o.status == "cancelled"):
        sign = 1 if body.status == "cancelled" else -1
        for i in o.items:
            v = db.get(ProductVariant, i.variant_id) if i.variant_id else None
            if v:
                v.stock += sign * i.quantity
    if body.payment_status is not None and body.payment_status not in PAYMENT_STATUSES:
        raise HTTPException(400, "Unknown payment status")
    for k, v in body.model_dump(exclude_unset=True).items():
        setattr(o, k, v)
    db.commit()
    return get_order(oid, db)



@router.get("/orders/{oid}/payment-proof", dependencies=auth)
def payment_proof(oid: int, db: Session = Depends(get_db)):
    """The customer's UPI screenshot. Admins only; it is never public."""
    o = db.get(Order, oid) or _404("Order")
    p = upi.proof_path(o.upi_proof) or _404("Screenshot")
    return FileResponse(p, headers={"Cache-Control": "private, no-store"})


class UpiCheck(BaseModel):
    action: str  # paid / reject
    note: str | None = Field(None, max_length=250)


@router.post("/orders/{oid}/upi", dependencies=auth)
def check_upi(oid: int, body: UpiCheck, db: Session = Depends(get_db)):
    """After checking the bank app: mark the UPI payment received, or reject the
    reference so the customer can send it again."""
    o = db.scalars(select(Order).where(Order.id == oid).with_for_update()).first() or _404("Order")
    if o.payment_method != "upi":
        raise HTTPException(400, "This order is not paid by UPI.")
    if body.action == "paid":
        if o.payment_status == "paid":
            raise HTTPException(400, "Already marked paid.")
        if not o.upi_utr:
            raise HTTPException(400, "The customer has not sent a UTR yet.")
        o.payment_status, o.payment_note = "paid", None
        if o.status == "pending":
            o.status = "paid"
    elif body.action == "reject":
        if o.payment_status != "to_check":
            raise HTTPException(400, "There is no payment waiting to be checked.")
        reason = (body.note or "").strip() or "We could not find this payment. Please check the UTR and send it again."
        when = datetime.now(timezone.utc).strftime("%d %b %Y")
        o.note = ((o.note or "") + f"\nUPI reference {o.upi_utr} rejected on {when}: {reason}").strip()
        upi.delete_proof(o.upi_proof)
        o.upi_utr = o.upi_proof = o.upi_sent_at = None
        o.payment_status, o.payment_note = "unpaid", reason
    else:
        raise HTTPException(400, "Unknown action")
    db.commit()
    return get_order(oid, db)


# ---------------------------------------------------------------- customers


@router.get("/customers", dependencies=auth)
def list_customers(q: str | None = None, db: Session = Depends(get_db)):
    orders = (select(Order.customer_id, func.count().label("n"), func.coalesce(func.sum(Order.total), 0).label("spent"),
                     func.max(Order.created_at).label("last"))
              .where(Order.status.notin_(["cancelled"]))
              .group_by(Order.customer_id).subquery())
    stmt = (select(Customer, orders.c.n, orders.c.spent, orders.c.last)
            .outerjoin(orders, orders.c.customer_id == Customer.id)
            .order_by(Customer.created_at.desc()).limit(500))
    if q:
        like = f"%{q.strip()}%"
        stmt = stmt.where(or_(Customer.name.ilike(like), Customer.phone.ilike(like), Customer.email.ilike(like)))
    return [
        {"id": c.id, "name": c.name, "phone": c.phone, "email": c.email, "gstin": c.gstin,
         "created_at": c.created_at, "orders": n or 0, "spent": spent or 0, "last_order": last}
        for c, n, spent, last in db.execute(stmt).all()
    ]


def _404(what: str):
    raise HTTPException(404, f"{what} not found")
