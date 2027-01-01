# Pereira Jerseys — End-to-End Test Checklist

Run every check below after deploying to `https://jerseystore.axrabhijeet.workers.dev/`.

## 1. Asset Weight & Zero Base64 (QA a)
- [ ] `GET /` (`index.html`) is under 200 KB (~63 KB uncompressed, ~15 KB gzipped).
- [ ] Network tab shows zero `data:image/` URLs; all jersey textures, previews, and crests load from `/images/<filename>` with HTTP 200.
- [ ] Below-fold images (Best Sellers, New Arrivals, Shop by Favourite crests) carry `loading="lazy"`.

## 2. Mobile Crash & Input Regressions
- [ ] Open Login, Register, Client Account, Checkout, and Admin modals on iOS Safari / Android Chrome:
  - [ ] No modal backdrop blur (`backdrop-filter`) present.
  - [ ] Typing in email/password/address fields does NOT zoom or crash the tab (`font-size: 16px`).
  - [ ] Pressing Left/Right Arrow keys while typing inside an input does NOT scrub the 3D rail.
  - [ ] 3D WebGL render loop pauses while any modal is open.

## 3. Isolated 3D Rail & Fallback (QA g)
- [ ] Desktop & mobile 3D rail loads and responds to swipe/drag/scrub.
- [ ] Block `three.min.js` in DevTools Network Request Blocking and reload:
  - [ ] Hero falls back to 2D jersey preview image cleanly without uncaught errors.
  - [ ] Login, Bag, Checkout, and Admin Console still work 100%.

## 4. Placeholder Products & Stray Button (QA i, j)
- [ ] On desktop (>820px), zero stray unstyled "Add to cart" button appears at bottom-left.
- [ ] The 4 placeholder cards (`France Home 2026` in Best Sellers, `India Cricket ODI 25/26` in Best Sellers, `Real Madrid Special Edition` in New Arrivals, `Inter Miami Away 25/26` in New Arrivals) display a **Coming Soon** badge, have NO Quick Add button, and tapping them shows a "Coming Soon!" toast.

## 5. Auth, Google Redirect Bag Persistence, Recovery & Resend (QA e, h)
- [ ] Add 1 jersey to Bag -> click Sign In -> Continue with Google -> return after OAuth redirect:
  - [ ] Bag still contains the jersey and badge count matches.
- [ ] Sign up with email/password -> click **Resend verification email** -> confirm success message & Brevo delivery.
- [ ] Click **Forgot password?** -> open reset link from email -> verify **Set a New Password** modal opens automatically -> set new password -> sign in with new password.

## 6. Server-Side Pricing, Customisation & Razorpay Checkout (QA b, c, d, m)
- [ ] Open Checkout: verify ZERO card number, CVV, expiry, or UPI ID inputs exist on our page.
- [ ] Country is restricted to **India**; non-6-digit pincodes are rejected both client-side and by `POST /api/create-order`.
- [ ] Add a Player Version jersey (₹1,499) + Custom Print (`MESSI #10`, +₹250) + 1 Sleeve Patch (+₹150) = ₹1,899; apply promo `PEREIRA10` (-₹190) -> server total ₹1,709 (FREE shipping).
- [ ] Click **Pay via Razorpay**:
  - [ ] `POST /api/create-order` returns HTTP 201 with `status: "Awaiting payment"` and server-computed totals.
  - [ ] `POST /api/create-payment` returns `razorpayOrderId` and opens Razorpay Hosted Checkout popup.
  - [ ] Complete test payment in Razorpay popup.
  - [ ] Confirm `POST /api/payment-webhook` verifies `x-razorpay-signature` and updates order status to `Paid`.
  - [ ] Confirm Brevo order confirmation email arrives with `printLabel`, `badges`, and `kitLabel`.
  - [ ] Confirm Client **My Orders** and Admin **Orders** both display `kitLabel`, `printLabel`, and `badges`.
- [ ] Tamper test: send a forged `POST /api/create-order` with `price: 1` or fake promo code -> confirm Worker ignores client price and computes real total from `price-list.json`.

## 7. Admin Catalog & Supabase RLS Security (QA f)
- [ ] Sign in as Admin -> **Catalog & Drops** -> upload a test jersey with front + detail photos -> verify it saves to `public.products` + `product-images` bucket and appears in **New Arrivals** in an incognito browser window.
- [ ] Delete the test drop -> verify it disappears for all users.
- [ ] Security check (as normal client in DevTools):
  - [ ] Direct `supabase.from('orders').insert(...)` is rejected by RLS.
  - [ ] Direct `supabase.from('admin_users').insert(...)` is rejected by RLS.
  - [ ] Direct `supabase.from('orders').select('*')` returns ONLY the signed-in user's own orders.

## 8. Policies, Social Links & SEO (QA k, l)
- [ ] Footer opens **Terms & Conditions**, **Shipping Policy**, **Returns & Size Exchange**, and **Privacy Policy** modals cleanly.
- [ ] Footer WhatsApp, Instagram, and `mailto:` links open valid destinations.
- [ ] `/robots.txt`, `/sitemap.xml`, and `/favicon.svg` return HTTP 200.
- [ ] `<meta property="og:image">` resolves to `/images/bestseller__real-madrid-26-27-home__front.webp` with HTTP 200.
