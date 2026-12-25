"""Public catalogue: categories and products (read only)."""
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from .. import photos
from ..database import get_db
from ..models import Category, GalleryPhoto, Product, ProductImage
from ..schemas import CategoryOut, ImageOut, ProductCard, ProductDetail, VariantOut

router = APIRouter(prefix="/api", tags=["catalogue"])


def _card(p: Product) -> dict:
    live = [v for v in p.variants if v.is_active]
    cheapest = min(live, key=lambda v: v.price) if live else None
    return {
        "id": p.id,
        "name": p.name,
        "slug": p.slug,
        "short_description": p.short_description,
        "category_slug": p.category.slug if p.category else None,
        "category_name": p.category.name if p.category else None,
        "image_url": p.images[0].url if p.images else None,
        "price_from": cheapest.price if cheapest else None,
        "mrp_from": cheapest.mrp if cheapest else None,
        "variant_count": len(live),
    }


@router.get("/gallery")
def gallery(db: Session = Depends(get_db)):
    """Photos for the Gallery page. Until the admin adds any, show the product photos."""
    rows = db.scalars(
        select(GalleryPhoto).where(GalleryPhoto.is_active.is_(True)).order_by(GalleryPhoto.sort_order, GalleryPhoto.id)
    ).all()
    if rows:
        return [{"url": g.url, "caption": g.caption} for g in rows]
    imgs = db.execute(
        select(ProductImage.url, Product.name)
        .join(Product, Product.id == ProductImage.product_id)
        .where(Product.is_active.is_(True))
        .order_by(Product.sort_order, Product.id, ProductImage.sort_order)
    ).all()
    seen, out = set(), []
    for url, name in imgs:
        if url not in seen:
            seen.add(url)
            out.append({"url": url, "caption": name})
    return out


@router.get("/categories", response_model=list[CategoryOut])
def list_categories(db: Session = Depends(get_db)):
    counts = dict(
        db.execute(
            select(Product.category_id, func.count())
            .where(Product.is_active.is_(True))
            .group_by(Product.category_id)
        ).all()
    )
    cats = db.scalars(
        select(Category).where(Category.is_active.is_(True)).order_by(Category.sort_order, Category.name)
    ).all()
    return [
        CategoryOut(
            id=c.id, name=c.name, slug=c.slug, description=c.description,
            image_url=c.image_url, product_count=counts.get(c.id, 0),
        )
        for c in cats
    ]


@router.get("/products", response_model=list[ProductCard])
def list_products(category: str | None = None, featured: bool = False, q: str | None = None,
                  db: Session = Depends(get_db)):
    stmt = (
        select(Product)
        .where(Product.is_active.is_(True))
        .options(selectinload(Product.variants), selectinload(Product.images), selectinload(Product.category))
        .order_by(Product.sort_order, Product.name)
    )
    if category:
        stmt = stmt.join(Category).where(Category.slug == category)
    if featured:
        stmt = stmt.where(Product.is_featured.is_(True))
    if q:
        stmt = stmt.where(Product.name.ilike(f"%{q.strip()}%"))
    return [_card(p) for p in db.scalars(stmt).all()]


@router.get("/products/{slug}", response_model=ProductDetail)
def get_product(slug: str, db: Session = Depends(get_db)):
    p = db.scalars(
        select(Product)
        .where(Product.slug == slug, Product.is_active.is_(True))
        .options(selectinload(Product.variants), selectinload(Product.images), selectinload(Product.category))
    ).first()
    if not p:
        raise HTTPException(404, "Product not found")
    return {
        **_card(p),
        "description": p.description,
        "meta_title": p.meta_title,
        "meta_description": p.meta_description,
        "variants": [
            VariantOut(id=v.id, sku=v.sku, size=v.size, colour=v.colour, mrp=v.mrp, price=v.price,
                       in_stock=v.stock > 0)
            for v in p.variants if v.is_active
        ],
        "images": [ImageOut(url=i.url, alt=i.alt) for i in p.images],
    }


@router.get("/photos/{name}")
def photo(name: str):
    """A shop photo uploaded in the admin. Names are random and never reused,
    so browsers may keep them for a year."""
    p = photos.path(name)
    if not p:
        raise HTTPException(404, "Photo not found")
    return FileResponse(p, media_type=photos.TYPES[p.suffix], headers={"Cache-Control": "public, max-age=31536000, immutable",
                                    "X-Content-Type-Options": "nosniff"})
