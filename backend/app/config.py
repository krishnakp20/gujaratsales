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
    # Cash on delivery.
    cod_enabled: bool = True

    # Pay by UPI QR: the customer scans a QR made for the order, then enters the
    # 12-digit UTR (and may add a screenshot) for the admin to check by hand.
    # The UPI choice is hidden at checkout while either of these is empty.
    upi_id: str = ""      # e.g. gujaratsales@okaxis
    upi_name: str = ""    # account name shown in the UPI app, e.g. Gujarat Sales
    # Merchant category code from the bank's printed QR (mc=...). Optional; when
    # set, the link also carries our order number as the transaction reference (tr).
    upi_mc: str = ""
    # Folder for payment screenshots (relative to backend/). Never served to the public.
    upload_dir: str = "uploads"
    upi_proof_max_kb: int = 900
    # Shop photos uploaded in the admin. Below nginx's usual 1 MB limit.
    photo_max_kb: int = 900

    @property
    def upi_ready(self) -> bool:
        return bool(self.upi_id.strip() and self.upi_name.strip())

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
