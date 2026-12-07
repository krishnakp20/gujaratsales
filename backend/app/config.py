from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Values come from backend/.env (see .env.example at the repo root)."""

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    database_url: str = "postgresql+psycopg://postgres:postgres@localhost:5432/gujaratsales"
    # Browser origins allowed to call the API directly (comma separated).
    cors_origins: str = "http://localhost:3000"

    # Admin panel. SECRET_KEY signs sign-in tokens; set a long random value.
    secret_key: str = "change-me"
    token_hours: int = 12
    # The first admin is created on start from these when no admin exists.
    admin_email: str = ""
    admin_password: str = ""
    admin_name: str = "Admin"

    # Shop checkout. Prices include GST. Delivery charge is added when the
    # items total is below free_shipping_above (0 = always charge).
    shipping_charge: float = 99
    free_shipping_above: float = 999
    # Cash on delivery. Online payment (Razorpay) is not built yet, so this is
    # the only way to pay for now.
    cod_enabled: bool = True

    # Razorpay (test mode first). Not used yet.
    razorpay_key_id: str = ""
    razorpay_key_secret: str = ""

    # Product images: "gcs" or "cloudinary". Not used yet.
    image_store: str = ""
    gcs_bucket: str = ""
    gcs_key_file: str = ""
    cloudinary_url: str = ""

    # Shiprocket (later). Not used yet.
    shiprocket_email: str = ""
    shiprocket_password: str = ""


settings = Settings()
