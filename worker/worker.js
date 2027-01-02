// =========================================================================
// PEREIRA JERSEYS — CLOUDFLARE WORKER (Static Assets + Order/Payment API)
// Zero secrets in code. All credentials are read strictly from `env.*`.
// =========================================================================
import PRICE_LIST from '../price-list.json';

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store'
};

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...JSON_HEADERS, ...extraHeaders }
  });
}

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/\//g, '-')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Constant-time string comparison for HMAC signature verification
function timingSafeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function verifyRazorpaySignature(rawBody, receivedSignature, secret) {
  if (!receivedSignature || !secret) return false;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuf = await crypto.subtle.sign('HMAC', key, enc.encode(rawBody));
  const expectedHex = Array.from(new Uint8Array(sigBuf))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
  return timingSafeEqual(expectedHex, receivedSignature.trim().toLowerCase());
}

// Verify Supabase user JWT via Supabase Auth API
async function verifySupabaseUser(request, env) {
  const authHeader = request.headers.get('Authorization') || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  const token = match[1].trim();
  const res = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'apikey': env.SUPABASE_ANON_KEY || env.SUPABASE_SERVICE_ROLE_KEY
    }
  });
  if (!res.ok) return null;
  return res.json();
}

// Supabase PostgREST helper using Service Role Key (server-only)
async function supabaseRest(env, path, options = {}) {
  const headers = {
    'apikey': env.SUPABASE_SERVICE_ROLE_KEY,
    'Authorization': `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (_) { data = text; }
  return { ok: res.ok, status: res.status, data };
}

async function isAdminUser(env, userId) {
  const res = await supabaseRest(env, `admin_users?user_id=eq.${encodeURIComponent(userId)}&select=user_id`);
  return res.ok && Array.isArray(res.data) && res.data.length > 0;
}

// Send Brevo transactional order confirmation email
async function sendBrevoOrderEmail(env, order, recipientEmail) {
  if (!env.BREVO_API_KEY || !env.BREVO_SENDER_EMAIL || !recipientEmail) {
    return { sent: false, reason: 'Brevo env vars or recipient email missing' };
  }
  const itemsRows = (order.items || []).map(it => {
    const customParts = [
      it.kitLabel || '',
      it.verLabel || 'Fan Version',
      `Size ${it.size}`,
      it.printLabel ? `Print: ${it.printLabel}` : '',
      (Array.isArray(it.badges) && it.badges.length) ? `Badges: ${it.badges.join(', ')}` : ''
    ].filter(Boolean).join(' · ');
    return `<tr>
      <td style="padding:8px 0;border-bottom:1px solid #eee;"><strong>${it.team}</strong><br/><span style="font-size:12px;color:#555;">${customParts}</span></td>
      <td style="padding:8px 0;border-bottom:1px solid #eee;text-align:center;">×${it.qty}</td>
      <td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right;">₹${Number(it.lineTotal || it.unitPrice * it.qty).toLocaleString('en-IN')}</td>
    </tr>`;
  }).join('');

  const htmlContent = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#0B1E2C;">
      <div style="background:#0B1E2C;color:#F3EFE3;padding:20px 24px;border-radius:10px 10px 0 0;">
        <h2 style="margin:0;letter-spacing:1px;">PEREIRA JERSEYS</h2>
        <p style="margin:6px 0 0;color:#C9A45C;font-size:13px;">Order Confirmation · ${order.order_ref}</p>
      </div>
      <div style="padding:20px 24px;border:1px solid #e5dfd0;border-top:none;border-radius:0 0 10px 10px;">
        <p>Hi ${order.customer_name},</p>
        <p>Your payment has been verified and your order <strong>${order.order_ref}</strong> is now confirmed!</p>
        <table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:14px;">
          <thead>
            <tr style="border-bottom:2px solid #0B1E2C;">
              <th style="text-align:left;padding-bottom:6px;">Item</th>
              <th style="text-align:center;padding-bottom:6px;">Qty</th>
              <th style="text-align:right;padding-bottom:6px;">Amount</th>
            </tr>
          </thead>
          <tbody>${itemsRows}</tbody>
        </table>
        <p style="font-size:14px;margin:6px 0;">Subtotal: <strong>₹${Number(order.subtotal).toLocaleString('en-IN')}</strong></p>
        ${Number(order.discount) > 0 ? `<p style="font-size:14px;margin:6px 0;color:#15803D;">Promo Discount: <strong>-₹${Number(order.discount).toLocaleString('en-IN')}</strong></p>` : ''}
        <p style="font-size:14px;margin:6px 0;">Pan-India Shipping: <strong>${Number(order.shipping) === 0 ? 'FREE' : '₹' + Number(order.shipping).toLocaleString('en-IN')}</strong></p>
        <p style="font-size:16px;margin:10px 0;">Total Paid: <strong>₹${Number(order.total).toLocaleString('en-IN')}</strong></p>
        <hr style="border:none;border-top:1px solid #eee;margin:16px 0;"/>
        <p style="font-size:13px;color:#555;"><strong>Delivery Address:</strong> ${[order.address, order.city, order.state, order.pincode, order.country].filter(Boolean).join(', ')}</p>
        <p style="font-size:12px;color:#777;">Estimated Pan-India delivery: 3–5 business days.</p>
      </div>
    </div>
  `;

  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'accept': 'application/json',
      'content-type': 'application/json',
      'api-key': env.BREVO_API_KEY
    },
    body: JSON.stringify({
      sender: {
        name: env.BREVO_SENDER_NAME || 'Pereira Jerseys',
        email: env.BREVO_SENDER_EMAIL
      },
      to: [{ email: recipientEmail, name: order.customer_name || 'Customer' }],
      subject: `Order Confirmed: ${order.order_ref} — Pereira Jerseys`,
      htmlContent
    })
  });
  return { sent: res.ok, status: res.status };
}

// =========================================================================
// POST /api/create-order
// =========================================================================
async function handleCreateOrder(request, env) {
  const user = await verifySupabaseUser(request, env);
  if (!user) return json({ error: 'Unauthorized. Please sign in first.' }, 401);

  let body;
  try { body = await request.json(); } catch (_) { return json({ error: 'Invalid JSON body.' }, 400); }

  const customerName = String(body.customerName || '').trim();
  const phone = String(body.phone || '').trim();
  const address = String(body.address || '').trim();
  const city = String(body.city || '').trim();
  const state = String(body.state || '').trim();
  const pincode = String(body.pincode || '').trim();
  const country = String(body.country || 'India').trim();
  const promoCode = String(body.promoCode || '').trim().toUpperCase();
  const rawItems = Array.isArray(body.items) ? body.items : [];

  if (!customerName || !phone || !address || !city || !state || !pincode) {
    return json({ error: 'All delivery fields are required.' }, 400);
  }
  if (country !== 'India') {
    return json({ error: 'Online checkout currently ships within India only.' }, 400);
  }
  if (!/^[1-9][0-9]{5}$/.test(pincode)) {
    return json({ error: 'Invalid 6-digit Indian pincode.' }, 400);
  }
  if (!rawItems.length || rawItems.length > 20) {
    return json({ error: 'Bag must contain between 1 and 20 line items.' }, 400);
  }

  // Load any dynamic admin-published products from Supabase `products` table
  const dynRes = await supabaseRest(env, 'products?active=eq.true&select=id,sku,title,team,kit_label,fan_price,player_price');
  const dynProducts = (dynRes.ok && Array.isArray(dynRes.data)) ? dynRes.data : [];
  const dynById = new Map(dynProducts.map(p => [String(p.id), p]));
  const dynBySku = new Map(dynProducts.map(p => [slugify(p.sku || p.title), p]));

  const rules = PRICE_LIST.pricingRules;
  const verifiedItems = [];
  let subtotal = 0;

  for (const item of rawItems) {
    const qty = Number(item.qty);
    if (!Number.isInteger(qty) || qty < rules.minQty || qty > rules.maxQty) {
      return json({ error: `Invalid quantity (${item.qty}). Allowed: ${rules.minQty}-${rules.maxQty}.` }, 400);
    }
    const size = String(item.size || '').trim().toUpperCase();
    if (!rules.allowedSizes.includes(size)) {
      return json({ error: `Invalid size "${size}".` }, 400);
    }

    const sku = slugify(item.sku || item.team);
    const catalogHit = PRICE_LIST.catalog[sku]
      || (item.productId ? dynById.get(String(item.productId)) : null)
      || dynBySku.get(sku);

    if (!catalogHit) {
      return json({ error: `Unknown product "${item.team || sku}".` }, 400);
    }

    const isPlayer = String(item.version || '').toLowerCase() === 'player' || /player/i.test(String(item.verLabel || ''));
    const basePrice = isPlayer
      ? Number(catalogHit.playerPrice ?? catalogHit.player_price ?? rules.playerVersionPrice)
      : Number(catalogHit.fanPrice ?? catalogHit.fan_price ?? rules.fanVersionPrice);

    const printLabel = String(item.printLabel || '').trim().slice(0, 32);
    const printExtra = printLabel ? rules.printExtraPrice : 0;

    const badges = Array.isArray(item.badges)
      ? item.badges.map(b => String(b).trim().slice(0, 40)).filter(Boolean).slice(0, 4)
      : [];
    const badgesExtra = badges.length * rules.badgeExtraPrice;

    const unitPrice = basePrice + printExtra + badgesExtra;
    const lineTotal = unitPrice * qty;
    subtotal += lineTotal;

    verifiedItems.push({
      sku,
      team: catalogHit.team || catalogHit.title || String(item.team),
      kitLabel: String(item.kitLabel || catalogHit.kitLabel || catalogHit.kit_label || '').slice(0, 60),
      version: isPlayer ? 'player' : 'fan',
      verLabel: isPlayer ? 'Player Version' : 'Fan Version',
      size,
      qty,
      printLabel,
      badges,
      unitPrice,
      lineTotal
    });
  }

  // Server-side promo calculation ONLY
  let discount = 0;
  let appliedPromo = null;
  if (promoCode && PRICE_LIST.promoCodes[promoCode]) {
    const rule = PRICE_LIST.promoCodes[promoCode];
    appliedPromo = promoCode;
    if (rule.type === 'percent') {
      discount = Math.round(subtotal * (rule.value / 100));
    } else if (rule.type === 'flat') {
      discount = Math.min(rule.value, subtotal);
    }
  }

  const afterDiscount = Math.max(0, subtotal - discount);
  const shipping = afterDiscount >= rules.freeShippingThreshold ? 0 : rules.shippingFee;
  const total = afterDiscount + shipping;
  const orderRef = '#PRJ-' + Date.now().toString(36).toUpperCase().slice(-6) + Math.floor(100 + Math.random() * 900);

  const customisationSummary = verifiedItems
    .filter(i => i.printLabel || i.badges.length)
    .map(i => `${i.team} (${i.size}): ${[i.printLabel ? 'Print ' + i.printLabel : '', i.badges.length ? 'Badges ' + i.badges.join('+') : ''].filter(Boolean).join(', ')}`)
    .join(' | ');

  const insertRow = {
    order_ref: orderRef,
    user_id: user.id,
    customer_name: customerName,
    customer_email: user.email || '',
    phone,
    address,
    city,
    state,
    pincode,
    country,
    items: verifiedItems,
    customisation_summary: customisationSummary,
    promo_code: appliedPromo,
    subtotal,
    discount,
    shipping,
    total,
    currency: 'INR',
    payment_method: 'Razorpay',
    status: 'Awaiting payment'
  };

  const dbRes = await supabaseRest(env, 'orders', {
    method: 'POST',
    headers: { 'Prefer': 'return=representation' },
    body: JSON.stringify(insertRow)
  });

  if (!dbRes.ok || !Array.isArray(dbRes.data) || !dbRes.data[0]) {
    console.error('Supabase insert order failed:', dbRes.status, dbRes.data);
    return json({ error: 'Could not save order. Please try again.' }, 500);
  }

  const saved = dbRes.data[0];
  return json({
    orderId: saved.id,
    orderRef: saved.order_ref,
    subtotal,
    discount,
    shipping,
    total,
    currency: 'INR',
    promoCode: appliedPromo,
    status: saved.status
  }, 201);
}

// =========================================================================
// POST /api/create-payment
// =========================================================================
async function handleCreatePayment(request, env) {
  const user = await verifySupabaseUser(request, env);
  if (!user) return json({ error: 'Unauthorized.' }, 401);

  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
    return json({ error: 'Razorpay credentials are not configured on Worker.' }, 500);
  }

  let body;
  try { body = await request.json(); } catch (_) { return json({ error: 'Invalid JSON.' }, 400); }
  const orderId = body.orderId;
  if (!orderId) return json({ error: 'orderId is required.' }, 400);

  const ordRes = await supabaseRest(
    env,
    `orders?id=eq.${encodeURIComponent(orderId)}&user_id=eq.${encodeURIComponent(user.id)}&select=*`
  );
  if (!ordRes.ok || !Array.isArray(ordRes.data) || !ordRes.data[0]) {
    return json({ error: 'Order not found.' }, 404);
  }
  const order = ordRes.data[0];
  if (order.status !== 'Awaiting payment') {
    return json({ error: `Order is already in "${order.status}" status.` }, 409);
  }

  const amountPaise = Math.round(Number(order.total) * 100);
  const authBasic = btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`);

  const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${authBasic}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: 'INR',
      receipt: order.order_ref,
      notes: {
        order_id: String(order.id),
        order_ref: order.order_ref,
        user_id: user.id
      }
    })
  });

  const rzpData = await rzpRes.json().catch(() => ({}));
  if (!rzpRes.ok || !rzpData.id) {
    console.error('Razorpay order creation failed:', rzpRes.status, rzpData);
    return json({ error: 'Could not create Razorpay order.' }, 502);
  }

  await supabaseRest(env, `orders?id=eq.${encodeURIComponent(order.id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ razorpay_order_id: rzpData.id })
  });

  return json({
    razorpayOrderId: rzpData.id,
    amountPaise,
    currency: 'INR',
    keyId: env.RAZORPAY_KEY_ID,
    orderRef: order.order_ref
  });
}

// =========================================================================
// POST /api/payment-webhook
// Marks order "Paid" ONLY after Razorpay HMAC-SHA256 signature verification
// =========================================================================
async function handlePaymentWebhook(request, env) {
  const signature = request.headers.get('x-razorpay-signature') || '';
  const rawBody = await request.text();

  const valid = await verifyRazorpaySignature(rawBody, signature, env.RAZORPAY_WEBHOOK_SECRET);
  if (!valid) {
    return json({ error: 'Invalid webhook signature.' }, 401);
  }

  let payload;
  try { payload = JSON.parse(rawBody); } catch (_) { return json({ error: 'Invalid JSON.' }, 400); }

  const event = payload.event || '';
  if (event !== 'payment.captured' && event !== 'order.paid') {
    return json({ received: true, ignored: event });
  }

  const paymentEntity = payload.payload?.payment?.entity || {};
  const orderEntity = payload.payload?.order?.entity || {};
  const rzpOrderId = paymentEntity.order_id || orderEntity.id;
  const rzpPaymentId = paymentEntity.id || null;

  if (!rzpOrderId) {
    return json({ error: 'Missing razorpay order_id in webhook payload.' }, 400);
  }

  const ordRes = await supabaseRest(
    env,
    `orders?razorpay_order_id=eq.${encodeURIComponent(rzpOrderId)}&select=*`
  );
  if (!ordRes.ok || !Array.isArray(ordRes.data) || !ordRes.data[0]) {
    return json({ error: 'Matching order not found.' }, 404);
  }

  const order = ordRes.data[0];
  if (order.status === 'Paid') {
    return json({ received: true, alreadyPaid: true });
  }

  // Verify captured amount matches server order total
  const expectedPaise = Math.round(Number(order.total) * 100);
  if (paymentEntity.amount && Number(paymentEntity.amount) !== expectedPaise) {
    console.error('Amount mismatch on webhook:', paymentEntity.amount, 'vs', expectedPaise);
    return json({ error: 'Payment amount mismatch.' }, 400);
  }

  const patchRes = await supabaseRest(env, `orders?id=eq.${encodeURIComponent(order.id)}`, {
    method: 'PATCH',
    headers: { 'Prefer': 'return=representation' },
    body: JSON.stringify({
      status: 'Paid',
      razorpay_payment_id: rzpPaymentId,
      payment_method: paymentEntity.method ? `Razorpay (${paymentEntity.method.toUpperCase()})` : 'Razorpay',
      paid_at: new Date().toISOString()
    })
  });

  const updatedOrder = (patchRes.ok && Array.isArray(patchRes.data) && patchRes.data[0]) ? patchRes.data[0] : order;

  // Trigger Brevo order confirmation email
  const recipientEmail = updatedOrder.customer_email || paymentEntity.email || '';
  if (recipientEmail) {
    await sendBrevoOrderEmail(env, updatedOrder, recipientEmail).catch(err => {
      console.error('Brevo email error:', err);
    });
  }

  return json({ received: true, orderRef: updatedOrder.order_ref, status: 'Paid' });
}

// =========================================================================
// POST /api/order-email
// Manual or admin-triggered Brevo order confirmation email
// =========================================================================
async function handleOrderEmail(request, env) {
  const internalSecret = request.headers.get('x-internal-secret') || '';
  let authorized = Boolean(env.INTERNAL_API_SECRET && timingSafeEqual(internalSecret, env.INTERNAL_API_SECRET));

  if (!authorized) {
    const user = await verifySupabaseUser(request, env);
    if (user && await isAdminUser(env, user.id)) {
      authorized = true;
    }
  }
  if (!authorized) return json({ error: 'Forbidden.' }, 403);

  let body;
  try { body = await request.json(); } catch (_) { return json({ error: 'Invalid JSON.' }, 400); }
  const orderId = body.orderId;
  if (!orderId) return json({ error: 'orderId is required.' }, 400);

  const ordRes = await supabaseRest(env, `orders?id=eq.${encodeURIComponent(orderId)}&select=*`);
  if (!ordRes.ok || !Array.isArray(ordRes.data) || !ordRes.data[0]) {
    return json({ error: 'Order not found.' }, 404);
  }
  const order = ordRes.data[0];
  const email = body.email || order.customer_email;
  const result = await sendBrevoOrderEmail(env, order, email);
  return json(result, result.sent ? 200 : 502);
}

// =========================================================================
// WORKER FETCH ROUTER
// =========================================================================
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === 'POST' && url.pathname === '/api/create-order') {
      return handleCreateOrder(request, env);
    }
    if (request.method === 'POST' && url.pathname === '/api/create-payment') {
      return handleCreatePayment(request, env);
    }
    if (request.method === 'POST' && url.pathname === '/api/payment-webhook') {
      return handlePaymentWebhook(request, env);
    }
    if (request.method === 'POST' && url.pathname === '/api/order-email') {
      return handleOrderEmail(request, env);
    }

    // Serve static frontend files (index.html, css/, js/, images/, robots.txt, sitemap.xml)
    if (env.ASSETS) {
    const serveShell = (path) => {
      const shellUrl = new URL(path, request.url);
      shellUrl.search = url.search;
      return env.ASSETS.fetch(new Request(shellUrl, request));
    };
    const sections = ['season', 'player-version', 'retro', 'full-sleeves', 'international', 'clearance', 'fan-set', 'winter', 'cricket'];
    const policyMatch = url.pathname.match(/^\/(terms|privacy|refund|shipping|contact)(\/.*)?$/);
        if (policyMatch) {
          return serveShell(`/${policyMatch[1]}/`);
        }
        const teamMatch = url.pathname.match(/^\/([^/]+)\/team\/.+/);
    if (teamMatch && sections.includes(teamMatch[1])) {
      return serveShell(`/${teamMatch[1]}/`);
    }
    if (/^\/search\/team\/.+/.test(url.pathname)) {
      return serveShell('/search/');
    }
    if (/^\/admin\/.+/.test(url.pathname)) {
      return serveShell('/admin/');
    }
    const buySlug = url.pathname.match(/^\/([^/]+)\/buy\/?$/)?.[1];
    if (buySlug && ![...sections, 'admin', 'jersey', 'api', '_next', 'search'].includes(buySlug)) {
      return serveShell('/jersey/buy/');
    }
    return env.ASSETS.fetch(request);
  }
    return new Response('Static assets binding not configured.', { status: 404 });
  }
};
