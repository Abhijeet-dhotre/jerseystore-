# Pereira Jerseys — Deployment & Handoff Notes

This guide is written for the deployment agent pushing `pereira-jerseys-services.zip` to GitHub, Cloudflare Workers, Supabase, Razorpay, and Brevo.

---

## 1. Exact GitHub File Paths to Push (`Abhijeet-dhotre/jerseystore-`, branch `main`)

Replace the single monolithic `index.html` at repo root with this directory layout:

```
frontend/
  index.html
  favicon.svg
  robots.txt
  sitemap.xml
  css/style.css
  js/app.js
  js/auth.js
  js/checkout.js
  js/rail3d.js
  images/                  (all 165 exact labeled image files)
worker/
  worker.js
  wrangler.toml
supabase/
  schema.sql
price-list.json
DEPLOY-NOTES.md
TEST-CHECKLIST.md
```

*(Remove the old 8.2 MB root `index.html` so Cloudflare Workers builds cleanly from `worker/wrangler.toml`.)*

---

## 2. Cloudflare Workers Build & Routing Settings

In Cloudflare Workers (`jerseystore` -> Settings -> Build):
- **GitHub Repository:** `Abhijeet-dhotre/jerseystore-`
- **Production Branch:** `main`
- **Root Directory:** `worker` (so Wrangler reads `worker/wrangler.toml`, which bundles `../price-list.json` and serves static assets from `../frontend`)
- **Deploy Command:** `npx wrangler deploy`
- **Worker Entrypoint:** `worker.js`
- **Static Assets Directory:** `../frontend` (bound as `ASSETS`)
- **Production URL:** `https://jerseystore.axrabhijeet.workers.dev/`

### Cloudflare Environment Variables & Secrets
Configure under **Cloudflare Workers -> jerseystore -> Settings -> Variables and Secrets** (or `wrangler secret put <NAME>` from `worker/`):

| Variable Name | Type | Where to get value |
|---|---|---|
| `SUPABASE_URL` | Plaintext (`[vars]` in `wrangler.toml`) | `https://ksypbhjverrgpqcykila.supabase.co` |
| `BREVO_SENDER_NAME` | Plaintext (`[vars]` in `wrangler.toml`) | `Pereira Jerseys` |
| `SUPABASE_ANON_KEY` | **Secret** | Supabase -> Project Settings -> API -> Publishable / anon key (`sb_publishable_...`) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Secret** | Supabase -> Project Settings -> API -> `service_role` secret key (**NEVER** put in frontend) |
| `RAZORPAY_KEY_ID` | **Secret** | Razorpay Dashboard -> Account & Settings -> API Keys (`rzp_test_...` for staging, `rzp_live_...` for live) |
| `RAZORPAY_KEY_SECRET` | **Secret** | Razorpay Dashboard -> Account & Settings -> API Keys |
| `RAZORPAY_WEBHOOK_SECRET` | **Secret** | Secret string set when creating the Razorpay webhook (must match Razorpay Dashboard exactly) |
| `BREVO_API_KEY` | **Secret** | Brevo -> SMTP & API -> API Keys (v3 transactional key) |
| `BREVO_SENDER_EMAIL` | **Secret** | Verified sender email address in Brevo (e.g. `orders@yourdomain` or verified Gmail) |
| `INTERNAL_API_SECRET` | **Secret** | Generate a random 32+ character string (used to authorize direct calls to `POST /api/order-email`) |

---

## 3. Supabase SQL Run Order & Auth Settings

### SQL Run Order
1. Open Supabase project **`pereira-jerseys`** (`https://ksypbhjverrgpqcykila.supabase.co`) -> **SQL Editor**.
2. Run the entire `supabase/schema.sql` file once. It is idempotent and safe on existing tables:
   - Creates `public.is_admin(uuid)` helper function.
   - Ensures `profiles`, `admin_users`, `store_settings`, `orders`, and new `products` table exist.
   - Adds `customer_email`, `customisation_summary`, `promo_code`, `razorpay_order_id`, `razorpay_payment_id`, `paid_at` columns to `orders`.
   - Applies CHECK constraints (`subtotal/discount/shipping/total >= 0`, `status` enum, `items` qty 1–10).
   - Enables strict RLS policies on all 5 tables (including blocking direct browser `INSERT` on `orders` and all browser writes on `admin_users`).
   - Creates public Storage bucket `product-images` + admin-only upload/delete policies.
3. Verify your admin user UUID is present in `public.admin_users`:
   - `select * from public.admin_users;`
   - If not yet added: `insert into public.admin_users (user_id) values ('<ADMIN_AUTH_USER_UUID>') on conflict do nothing;`

### Supabase Auth Redirect URLs
In Supabase -> **Authentication -> URL Configuration**:
- **Site URL:** `https://jerseystore.axrabhijeet.workers.dev/`
- **Redirect URLs (add all):**
  - `https://jerseystore.axrabhijeet.workers.dev/`
  - `https://jerseystore.axrabhijeet.workers.dev/*`
  - *(If using a custom domain later, add `https://<custom-domain>/` and `https://<custom-domain>/*`)*

Ensure **Email** provider has **Confirm email** enabled and **Brevo SMTP** configured so signup verification, resend verification, and password recovery emails deliver reliably.

---

## 4. Razorpay Webhook Configuration

In Razorpay Dashboard -> **Account & Settings -> Webhooks -> Add New Webhook**:
- **Webhook URL:** `https://jerseystore.axrabhijeet.workers.dev/api/payment-webhook`
- **Secret:** Same random string stored in Cloudflare secret `RAZORPAY_WEBHOOK_SECRET`
- **Active Events (enable both):**
  - `payment.captured`
  - `order.paid`

*(Orders are created in Supabase with `status = 'Awaiting payment'` and transition to `'Paid'` ONLY when `/api/payment-webhook` verifies `x-razorpay-signature` via HMAC-SHA256 and confirms the captured amount matches the server total.)*

---

## 5. Store Contact Links to Confirm Before Go-Live

In `frontend/index.html` and `frontend/js/app.js`, update these store links if your production handles differ:
- **WhatsApp link:** currently `https://wa.me/919876543210` (replace `919876543210` with your live store WhatsApp number)
- **Instagram link:** currently `https://instagram.com/pereirajerseys`
- **Support email:** `mailto:abhijeetdhotre2365@gmail.com`
