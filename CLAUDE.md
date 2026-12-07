# Gujarat Sales shop: notes for Claude

Online shop for Gujarat Sales, a Surat maker of epoxy resin (Table Top, Art, Deep Cast in several pack sizes) and resin-art glitters (glitter powders, chunk glitter shapes). Owner: Mr. Rajesh Pandey. Old site: gujaratsales.com. `README.md` has run steps and the open questions.

## Stack and layout

- `frontend/`: Next.js App Router, plain JavaScript (`.jsx`), plain CSS in `src/app/globals.css`. Pages are server components that fetch from the backend through `src/lib/api.js` (`API_URL`, default `http://127.0.0.1:8200`). `next.config.mjs` proxies browser calls on `/api/*` to the backend. Shop pages are in `src/app/(shop)/` (its `layout.jsx` has the header and footer). The admin panel is in `src/app/admin/`: client pages that call `/api/admin/*` through `src/lib/adminApi.js` with a token kept in localStorage; the frame is `src/components/admin/AdminShell.jsx` and its styles are in `src/app/admin/admin.css`.
- Admin API: `backend/app/routers/admin.py`. Every route except `/login` needs `current_admin` (`app/security.py`: PBKDF2 passwords and HMAC-signed tokens with `SECRET_KEY`, standard library only). The first admin is created on start from `ADMIN_EMAIL` / `ADMIN_PASSWORD` when the `admin_users` table is empty.
- `backend/`: FastAPI + SQLAlchemy 2 + psycopg 3 on PostgreSQL 16. `app/main.py` (app and routers), `app/models.py`, `app/schemas.py`, `app/routers/`, `app/config.py` (settings from `backend/.env`), `app/seed.py` (sample data).
- Cart and checkout: `backend/app/routers/shop.py` (`/api/cart`, `/api/checkout`, `/api/orders/{number}?key=`). The cart is found by the httpOnly `gs_cart` cookie, which reaches the backend through the `/api` proxy, so the browser must call `/api/...` on the same site (`src/lib/cart.js`). Checkout locks the variants (`FOR UPDATE`), re-checks stock, copies the order, takes the stock off and sets the number `GS-{id:06d}`. The order-placed page needs `orders.view_key`. `cartApi` fires a `gs-cart` window event that the header `CartLink` listens to. Delivery charge and cash on delivery come from `.env` (`SHIPPING_CHARGE`, `FREE_SHIPPING_ABOVE`, `COD_ENABLED`); prices include GST. Admin order cancel / un-cancel moves stock back and forth.
- Money is rupees in `Numeric(10,2)`. Convert to paise only when calling Razorpay.
- A product has variants; the variant (size and/or colour, MRP, offer price, stock, SKU) is what goes in the cart and on an order. Orders copy names, prices and the address so later edits never change past orders.

## Schema changes: no Alembic

- New tables are created on start by `create_all` in `init_db()`, under `pg_advisory_lock(727101)` so several workers do not collide.
- A new column on an existing table must also go into `ensure_columns()` in `backend/app/database.py` (`ALTER TABLE ... ADD COLUMN IF NOT EXISTS ...`).

## Running locally (Windows)

- Backend: `cd backend; .\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8200`. Docs at `/docs`.
- Frontend: `cd frontend; npm run dev` on port 3000.
- Ports 8000 and 5173 belong to the DialDesk CRM, 8100 to the oyo-weddingz project, and 5180 to another app of the user. Leave them alone.
- Database `gujaratsales` on local PostgreSQL 16; the connection string is in `backend/.env` (never commit it).

## Working with this user

- The user runs operations at DialDesk and builds client projects. They give instructions step by step, test on their PC first, then deploy.
- Use plain words in the UI and in replies. Keep the design clean and compact.
- The client's detailed requirements are not in yet. Ask before building features beyond the base (payments, order messages, customer sign-in, new admin screens, enquiry forms).
- The user commits and pushes by hand. Never run `git commit` or `git push`; list the changed files and give run or deploy steps.
- Deploy: `deploy/setup.sh` (first time) and `deploy/update.sh` on the client's VPS, beside the old live site. See README, "Server". Never touch the old site there.
