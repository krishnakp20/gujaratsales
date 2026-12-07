from decimal import Decimal

from pydantic import BaseModel, ConfigDict


class ORM(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class CategoryOut(ORM):
    id: int
    name: str
    slug: str
    description: str | None = None
    image_url: str | None = None
    product_count: int = 0


class VariantOut(ORM):
    id: int
    sku: str
    size: str | None = None
    colour: str | None = None
    mrp: Decimal
    price: Decimal
    in_stock: bool


class ImageOut(ORM):
    url: str
    alt: str | None = None


class ProductCard(ORM):
    """Short form for product lists."""

    id: int
    name: str
    slug: str
    short_description: str | None = None
    category_slug: str | None = None
    category_name: str | None = None
    image_url: str | None = None
    price_from: Decimal | None = None
    mrp_from: Decimal | None = None
    variant_count: int = 0


class ProductDetail(ProductCard):
    description: str | None = None
    meta_title: str | None = None
    meta_description: str | None = None
    variants: list[VariantOut] = []
    images: list[ImageOut] = []
