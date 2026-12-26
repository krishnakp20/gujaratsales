# Gujarat Sales: online shop

New website and shop for Gujarat Sales, Surat (epoxy resin and resin-art glitters). Replaces the old site at gujaratsales.com.

- `frontend/`: Next.js (React). The customer shop renders on the server so search engines see full pages. The admin panel is in the same app under `/admin`.
- `backend/`: FastAPI with SQLAlchemy and PostgreSQL 16.
- Payments: cash on delivery, and UPI QR checked by hand (below). A gateway such as Razorpay may come later; its order fields are kept. Images: Google Cloud Storage or Cloudinary. Shipping: Shiprocket later. These are not wired in yet.

## What works now

- Catalogue API: `GET /api/categories`, `GET /api/products` (`?category=slug`, `?featured=true`, `?q=text`), `GET /api/products/{slug}`, `GET /api/health`.
- Shop pages: home (categories and popular products), product list with category filter and search, product page with pack sizes, colours, MRP and offer price, Add to cart, and an "Order on WhatsApp" button.
- Cart (`/cart`): change quantity, remove, delivery charge, "you save" on MRP, and a hint for free delivery. The cart is kept on the server for 60 days and found by a browser cookie, so no sign-in is needed. Items that went out of stock or off sale are marked and block checkout.
- Checkout (`/checkout`): name, mobile, email, address (state list), optional GST number and a note. Payment is **Pay by UPI** or **cash on delivery** (UPI shows only when `UPI_ID` and `UPI_NAME` are set). Placing the order checks stock again, takes the stock off, saves the customer and address (found by mobile number), and empties the cart. Order numbers are `GS-000001` onwards.
- Order placed page (`/order/GS-…?key=…`): only opens with the random key from checkout. The browser remembers the buyer's details for next time.
- Pay by UPI (`backend/app/upi.py`), no gateway:
  - The order page shows a QR made by our backend (no outside QR service) for `UPI_ID` / `UPI_NAME` with the order amount (from the saved order) and order number, the UPI ID with a Copy button, and on phones a "Pay in UPI app" button.
  - The customer then enters the 12-digit UTR and may add a screenshot (JPG/PNG/WebP, made smaller in the browser, up to `UPI_PROOF_MAX_KB`). A UTR can be used on one order only. They can do this later from the same order link.
  - The payment becomes "Payment to be checked". The dashboard shows how many wait; Orders has a Payment filter. On the order page the admin sees the UTR and screenshot (admins only, kept in `backend/uploads/payments`), then marks it paid (an order still Pending becomes Paid) or rejects it with a message, so the customer can send it again. Nothing is marked paid by itself.
  - Stock is taken off when the order is placed. An unpaid UPI order keeps its stock until the admin cancels it (cancelling puts the stock back). There is no automatic cancelling.
- Delivery charge settings in `backend/.env`: `SHIPPING_CHARGE` (default 99), `FREE_SHIPPING_ABOVE` (default 999; 0 = always charge), `COD_ENABLED`. Prices include GST. These defaults are placeholders until the client decides.
- Cancelling an order in the admin puts its stock back (changing it back from cancelled takes the stock off again).
- Data model for categories, products, variants (size / colour, MRP, offer price, stock), images, customers, addresses, cart, orders and admin users. Tables are created on start.
- Admin panel at http://localhost:3000/admin:
  - Sign in. The first admin is made on start from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `backend/.env` when no admin exists yet.
  - Dashboard: sales today and this month (paid orders), orders today, orders to send, recent orders, low stock (5 or less), and a notice when UPI payments wait to be checked.
  - Products: list with search (name or SKU), category and status filters; add, edit and delete. Each product has options (SKU, pack size, colour, MRP, offer price, stock, weight), on sale / popular switches, HSN and GST, search-engine title and description, and photos: upload (several at once) or paste a link. The same upload is in Categories and Gallery. Photos are made smaller in the browser and kept in `backend/uploads/photos`, shown at `/api/photos/…`. That folder is not in git, so include it in server backups.
  - Categories: add, edit, hide, delete (only when empty).
  - Orders: list with search, status, payment and date filters; order page with items, totals, delivery address, and status, payment, courier, tracking number and note to update.
  - Customers: list with order count and amount spent.
- Not built yet: a payment gateway (Razorpay), order messages to the customer and to the shop (email / SMS / WhatsApp), customer sign-in and order history.
- Not in the admin yet: more admin users and roles, coupons, invoices, reports.

## Run on Windows (first time)

Needs Python 3.10+, Node 20+ and PostgreSQL 16.

1. Create the database (PowerShell; asks for the postgres password):

   ```powershell
   & "C:\Program Files\PostgreSQL\16\bin\createdb.exe" -U postgres -h localhost gujaratsales
   ```

2. Backend:

   ```powershell
   cd D:\Project\gs\backend
   python -m venv .venv
   .\.venv\Scripts\python.exe -m pip install -r requirements.txt
   copy .env.example .env      # then set DATABASE_URL, SECRET_KEY, ADMIN_EMAIL and ADMIN_PASSWORD
   .\.venv\Scripts\python.exe -m app.seed
   .\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8200
   ```

   API docs: http://127.0.0.1:8200/docs

3. Frontend (second window):

   ```powershell
   cd D:\Project\gs\frontend
   npm install
   npm run dev
   ```

   Shop: http://localhost:3000

Port 8200 is used because the DialDesk CRM uses 8000 and the oyo-weddingz project uses 8100. If the backend runs elsewhere, set `API_URL` in `frontend/.env.local`.

## Run again later

```powershell
cd D:\Project\gs\backend; .\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8200
```

```powershell
cd D:\Project\gs\frontend; npm run dev
```

## Sample data

`python -m app.seed` adds 3 categories, 6 sample products, and one sample customer with two sample orders (`GS-SAMPLE-1`, `GS-SAMPLE-2`) to try the admin screens. Prices and texts are placeholders, not the client's real catalogue. It is safe to run again (existing rows are skipped). Delete the sample orders before go-live.

## Server

The demo runs on the client's Hostinger VPS (Ubuntu, nginx) on a subdomain, beside the old gujaratsales.com. The code is in `/opt/gs-shop`. Two systemd services run it: `gs-shop-api` (uvicorn, `127.0.0.1:8101`) and `gs-shop-web` (Next.js, `127.0.0.1:3101`). The database and its user are both `gs_shop`. Node is a separate copy in `/opt/gs-shop-node`, so the old site's Node is not touched.

- First time: `sudo bash /opt/gs-shop/deploy/setup.sh demo.gujaratsales.com`, then `sudo certbot --nginx -d demo.gujaratsales.com`.
- After each push: `sudo bash /opt/gs-shop/deploy/update.sh`.
- Logs: `sudo journalctl -u gs-shop-api -n 60 --no-pager` (or `gs-shop-web`).
- `deploy/products.sql` is a copy of the catalogue (no customers or orders). Setup loads it only into an empty database.
- Go-live on the main domain: `sudo bash /opt/gs-shop/deploy/golive.sh`. It shows the shop at https://gujaratsales.com, sends www, demo, admin and api there, lets Google list the site, and moves the old site's nginx file to a backup in `/root/nginx-before-golive-…`. The old site's code and database are not touched.

## Open questions for the client

- UPI ID and account name for the QR (Pay by UPI stays hidden until they are set).
- Delivery charge and free-delivery amount (placeholders: ₹99, free from ₹999). Cash on delivery for all pincodes, or with a limit?
- Admin panel: the base is built (products, categories, orders, customers). Do they also need staff logins with roles, coupons, GST invoices, reports?
- Payment gateway later (Razorpay assumed) and courier (Shiprocket assumed).
- Move the old site's products across, and the old product names and URLs?
- Bulk / dealer pricing and enquiry form, About page, blog.
