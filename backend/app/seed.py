"""Add a few SAMPLE categories and products so the shop has something to show.

Run from backend/:  .\\.venv\\Scripts\\python.exe -m app.seed
Safe to repeat: rows are matched by slug / SKU and skipped when present.
Prices and texts here are placeholders, not the client's real catalogue.
"""
from decimal import Decimal as D

from sqlalchemy import select

from .database import SessionLocal, init_db
from .models import Category, Customer, Order, OrderItem, Product, ProductVariant

CATEGORIES = [
    ("Epoxy Resin", "epoxy-resin", "Two-part epoxy resin for table tops, art and casting.", 1),
    ("Glitter Powder", "glitter-powder", "Fine glitter powders for resin art.", 2),
    ("Chunk Glitter", "chunk-glitter", "Glitter shapes and flakes for resin art.", 3),
]

# (category slug, name, slug, short description, featured, [(sku, size, colour, mrp, price, stock)])
PRODUCTS = [
    ("epoxy-resin", "Table Top Epoxy Resin", "table-top-epoxy-resin",
     "Crystal clear, low-yellowing resin for river tables and coatings.", True,
     [("TT-1500", "1.5 kg", None, D("1400"), D("1050"), 20),
      ("TT-3000", "3 kg", None, D("2700"), D("2050"), 15),
      ("TT-15000", "15 kg", None, D("10500"), D("8100"), 5)]),
    ("epoxy-resin", "Art Epoxy Resin", "art-epoxy-resin",
     "Thin pour resin for coasters, jewellery and wall art.", True,
     [("ART-750", "750 g", None, D("1500"), D("1150"), 25),
      ("ART-1500", "1.5 kg", None, D("2600"), D("1990"), 12)]),
    ("epoxy-resin", "Deep Cast Epoxy Resin", "deep-cast-epoxy-resin",
     "Slow curing resin for thick pours and casting.", False,
     [("CAST-1500", "1.5 kg", None, D("1700"), D("1300"), 10),
      ("CAST-4500", "4.5 kg", None, D("4600"), D("3550"), 6)]),
    ("glitter-powder", "Fine Glitter Powder", "fine-glitter-powder",
     "Super fine glitter that mixes evenly in resin.", True,
     [("GP-GOLD-50", "50 g", "Gold", D("150"), D("110"), 50),
      ("GP-SILV-50", "50 g", "Silver", D("150"), D("110"), 50),
      ("GP-HOLO-50", "50 g", "Holographic", D("180"), D("135"), 40)]),
    ("chunk-glitter", "Star Chunk Glitter", "star-chunk-glitter",
     "Star shaped glitter pieces for resin art.", False,
     [("CG-STAR-GOLD", "20 g", "Gold", D("120"), D("90"), 30),
      ("CG-STAR-SILV", "20 g", "Silver", D("120"), D("90"), 0)]),
    ("chunk-glitter", "Heart Chunk Glitter", "heart-chunk-glitter",
     "Heart shaped glitter pieces for resin art.", False,
     [("CG-HEART-RED", "20 g", "Red", D("120"), D("90"), 30)]),
]


def run():
    init_db()
    db = SessionLocal()
    try:
        cats = {}
        for name, slug, desc, order in CATEGORIES:
            c = db.scalars(select(Category).where(Category.slug == slug)).first()
            if not c:
                c = Category(name=name, slug=slug, description=desc, sort_order=order)
                db.add(c)
            cats[slug] = c
        db.flush()

        added = 0
        for i, (cat, name, slug, short, featured, variants) in enumerate(PRODUCTS):
            if db.scalars(select(Product).where(Product.slug == slug)).first():
                continue
            p = Product(category=cats[cat], name=name, slug=slug, short_description=short,
                        description=short, is_featured=featured, sort_order=i)
            for j, (sku, size, colour, mrp, price, stock) in enumerate(variants):
                p.variants.append(ProductVariant(sku=sku, size=size, colour=colour, mrp=mrp,
                                                 price=price, stock=stock, sort_order=j))
            db.add(p)
            added += 1
        db.commit()
        print(f"Seed done: {len(cats)} categories, {added} new products.")
        seed_orders(db)
    finally:
        db.close()


SAMPLE_ORDERS = [
    # (number, status, payment_status, [(sku, qty)])
    ("GS-SAMPLE-1", "paid", "paid", [("TT-1500", 2), ("GP-GOLD-50", 3)]),
    ("GS-SAMPLE-2", "pending", "unpaid", [("ART-750", 1)]),
]


def seed_orders(db):
    """One sample customer with two sample orders, to try the admin screens."""
    if db.scalars(select(Order).where(Order.number == SAMPLE_ORDERS[0][0])).first():
        return
    c = db.scalars(select(Customer).where(Customer.phone == "9000000001")).first()
    if not c:
        c = Customer(name="Sample Customer", phone="9000000001", email="sample.customer@example.com")
        db.add(c)
        db.flush()
    for number, status, pay, lines in SAMPLE_ORDERS:
        o = Order(number=number, customer_id=c.id, status=status, payment_status=pay, payment_method="razorpay",
                  ship_name=c.name, ship_phone=c.phone, ship_email=c.email, ship_line1="12, Sample Street",
                  ship_city="Surat", ship_state="Gujarat", ship_pincode="395001", note="Sample order")
        subtotal = D("0")
        for sku, qty in lines:
            v = db.scalars(select(ProductVariant).where(ProductVariant.sku == sku)).first()
            if not v:
                continue
            line = v.price * qty
            subtotal += line
            o.items.append(OrderItem(variant_id=v.id, product_name=v.product.name,
                                     variant_label=" / ".join(x for x in (v.size, v.colour) if x), sku=v.sku,
                                     mrp=v.mrp, price=v.price, quantity=qty, line_total=line))
        o.subtotal = subtotal
        o.shipping_charge = D("0") if subtotal >= 999 else D("80")
        o.total = o.subtotal + o.shipping_charge
        db.add(o)
    db.commit()
    print(f"Added {len(SAMPLE_ORDERS)} sample orders.")


if __name__ == "__main__":
    run()
