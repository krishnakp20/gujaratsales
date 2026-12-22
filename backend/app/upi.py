"""Pay by UPI QR.

There is no payment gateway. The order page shows a QR made here (no outside
QR service sees the order) for the shop's UPI ID with the amount and order
number filled in. The customer pays in any UPI app, then sends the 12-digit
UTR (UPI reference) and may add a screenshot. The admin checks the bank app
and marks the order paid or rejects the UTR. Nothing is marked paid by itself.
"""
import re
import secrets
from decimal import Decimal
from pathlib import Path
from urllib.parse import quote

import segno

from .config import settings

UTR_RE = re.compile(r"\d{12}")

# First bytes of the image types we accept, and the file ending we save with.
_IMAGE_TYPES = ((b"\xff\xd8\xff", ".jpg"), (b"\x89PNG\r\n\x1a\n", ".png"))


def methods() -> list[str]:
    """Payment ways open at checkout."""
    return (["cod"] if settings.cod_enabled else []) + (["upi"] if settings.upi_ready else [])


def pay_link(number: str, amount: Decimal) -> str:
    """Standard UPI intent link (NPCI): payee, name, amount, currency, note.
    With UPI_MC set it is a merchant link: mc (merchant code) and tr (our own
    order number; never the fixed tr printed on the bank's QR)."""
    parts = {"pa": settings.upi_id.strip(), "pn": settings.upi_name.strip()}
    mc = settings.upi_mc.strip()
    if mc:
        parts.update(mc=mc, tr=number)
    parts.update(am=f"{Decimal(amount):.2f}", cu="INR", tn=f"Order {number}")
    return "upi://pay?" + "&".join(f"{k}={quote(v, safe='@.-_')}" for k, v in parts.items())


def qr_svg(link: str) -> str:
    """The QR as an inline SVG (no width/height, so CSS sizes it)."""
    return segno.make(link, error="m").svg_inline(scale=1, border=2, omitsize=True, dark="#0d1520")


def clean_utr(raw: str) -> str | None:
    utr = re.sub(r"\s", "", raw or "")
    return utr if UTR_RE.fullmatch(utr) else None


def proof_dir() -> Path:
    d = Path(settings.upload_dir) / "payments"
    d.mkdir(parents=True, exist_ok=True)
    return d


def image_ext(data: bytes) -> str | None:
    for magic, ext in _IMAGE_TYPES:
        if data.startswith(magic):
            return ext
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return ".webp"
    return None


def save_proof(order_id: int, data: bytes, ext: str) -> str:
    name = f"o{order_id}-{secrets.token_hex(8)}{ext}"
    (proof_dir() / name).write_bytes(data)
    return name


def proof_path(name: str | None) -> Path | None:
    if not name or "/" in name or "\\" in name or name.startswith("."):
        return None
    p = proof_dir() / name
    return p if p.is_file() else None


def delete_proof(name: str | None) -> None:
    p = proof_path(name)
    if p:
        p.unlink(missing_ok=True)
