"""Admin passwords and sign-in tokens, using only the Python standard library."""
import base64
import hashlib
import hmac
import json
import secrets
import time

from fastapi import Depends, Header, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from .config import settings
from .database import get_db
from .models import AdminUser

ITERATIONS = 260_000


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), ITERATIONS).hex()
    return f"pbkdf2${ITERATIONS}${salt}${digest}"


def check_password(password: str, stored: str | None) -> bool:
    try:
        _, iters, salt, digest = (stored or "").split("$")
    except ValueError:
        return False
    test = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), int(iters)).hex()
    return hmac.compare_digest(test, digest)


def _b64(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def _sign(body: str) -> str:
    return _b64(hmac.new(settings.secret_key.encode(), body.encode(), hashlib.sha256).digest())


def make_token(admin_id: int) -> str:
    body = _b64(json.dumps({"uid": admin_id, "exp": int(time.time()) + settings.token_hours * 3600}).encode())
    return f"{body}.{_sign(body)}"


def read_token(token: str) -> int | None:
    try:
        body, sig = token.split(".")
        if not hmac.compare_digest(sig, _sign(body)):
            return None
        data = json.loads(base64.urlsafe_b64decode(body + "=" * (-len(body) % 4)))
        return int(data["uid"]) if data["exp"] > time.time() else None
    except Exception:
        return None


def current_admin(authorization: str = Header(default=""), db: Session = Depends(get_db)) -> AdminUser:
    token = authorization.removeprefix("Bearer ").strip()
    uid = read_token(token) if token else None
    admin = db.get(AdminUser, uid) if uid else None
    if not admin or not admin.is_active:
        raise HTTPException(401, "Please sign in again")
    return admin


def ensure_admin(db: Session) -> None:
    """Create the first admin from ADMIN_EMAIL / ADMIN_PASSWORD when there is none."""
    if db.scalars(select(AdminUser).limit(1)).first():
        return
    if not settings.admin_email or not settings.admin_password:
        print("No admin user yet: set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env and restart.")
        return
    db.add(AdminUser(email=settings.admin_email.lower().strip(), name=settings.admin_name,
                     password_hash=hash_password(settings.admin_password)))
    db.commit()
    print(f"Admin user created: {settings.admin_email}")
