"""Shop photos uploaded in the admin (products, categories, gallery).

Files are kept on this server in UPLOAD_DIR/photos and shown to everyone at
/api/photos/<name>. That link is stored just like a pasted web link. Payment
screenshots are in another folder and are never served from here.
"""
import re
import secrets
from pathlib import Path

from .config import settings

# Set by us: Windows and some servers do not know the WebP type.
TYPES = {".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp"}
NAME_RE = re.compile(r"[0-9a-f]{24}\.(jpg|png|webp)")


def _dir() -> Path:
    return Path(settings.upload_dir) / "photos"


def save(data: bytes, ext: str) -> str:
    """Saves the picture and returns its link."""
    _dir().mkdir(parents=True, exist_ok=True)
    name = secrets.token_hex(12) + ext
    (_dir() / name).write_bytes(data)
    return f"/api/photos/{name}"


def path(name: str) -> Path | None:
    if not NAME_RE.fullmatch(name):
        return None
    p = _dir() / name
    return p if p.is_file() else None
