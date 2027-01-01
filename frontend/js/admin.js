// =========================================================================
// PEREIRA JERSEYS — OWNER ADMIN PANEL
// Business-only operations: Clients, Customer Orders (with photos & shipping),
// Needs Action & Today's Packing List, Payments, Minimal Products & Size Stock.
// =========================================================================
(function initPereiraAdmin() {
  const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
  const DEFAULT_STOCK = { S: 5, M: 8, L: 8, XL: 5, XXL: 3 };
  const LOW_STOCK_LIMIT = 2;
  const FLOW_STEPS = ['Paid', 'Confirmed', 'Shipped', 'Delivered'];
  const COURIER_PRESETS = ['Delhivery', 'BlueDart', 'DTDC', 'Shiprocket', 'India Post'];

  let state = {
    tab: 'clients',
    orders: [],
    profiles: [],
    products: [],
    clients: [],
    clientSearch: '',
    clientFilter: 'all',
    orderSearch: '',
    orderStatusFilter: 'all',
    selectedClientKey: null,
    selectedClientLabel: '',
    highlightOrderId: null,
    paymentSearch: '',
    paymentFilter: 'all',
    mockMode: false,
    shippingOrder: null
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatINR(n) {
    return '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN');
  }

  function formatDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function isToday(iso) {
    if (!iso) return false;
    const d = new Date(iso);
    const now = new Date();
    return d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate();
  }

  function cleanPhoneForWA(phone) {
    const digits = String(phone || '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits.length === 10) return '91' + digits;
    return digits;
  }

  function getAuth() {
    return window.PereiraAuth || {};
  }

  function getBridge() {
    return (window.PereiraAuth && window.PereiraAuth._adminBridge) || {};
  }

  function toast(msg) {
    if (getBridge().showToast) {
      getBridge().showToast(msg);
    } else if (window.PereiraApp && window.PereiraApp.showToast) {
      window.PereiraApp.showToast(msg);
    }
  }

  // Resolve proper jersey photo for any order item (saved img, textureKey, or team match)
  function resolveJerseyPhoto(item) {
    if (!item) return '';
    if (item.img && typeof item.img === 'string') return item.img;
    if (item.imgFront && typeof item.imgFront === 'string') return item.imgFront;
    if (item.image && typeof item.image === 'string') return item.image;

    const app = window.PereiraApp;
    const key = item.textureKey || '';
    if (app) {
      if (key && app.EXTRA_PREVIEWS && app.EXTRA_PREVIEWS[key] && app.EXTRA_PREVIEWS[key][0]) {
        return app.EXTRA_PREVIEWS[key][0];
      }
      if (key && app.JERSEY_TEXTURES && app.JERSEY_TEXTURES[key]) {
        return app.JERSEY_TEXTURES[key];
      }
      const needle = String(item.team || '').toLowerCase().trim();
      if (needle && Array.isArray(app.RACKS)) {
        for (const rack of app.RACKS) {
          for (const t of (rack.teams || [])) {
            const tName = String(t.name || '').toLowerCase();
            if (tName === needle || tName.includes(needle) || needle.includes(tName)) {
              const tk = t.textureKey;
              if (app.EXTRA_PREVIEWS && app.EXTRA_PREVIEWS[tk] && app.EXTRA_PREVIEWS[tk][0]) {
                return app.EXTRA_PREVIEWS[tk][0];
              }
              if (app.JERSEY_TEXTURES && app.JERSEY_TEXTURES[tk]) {
                return app.JERSEY_TEXTURES[tk];
              }
            }
          }
        }
      }
    }

    // Check Supabase published drops
    const needle = String(item.team || '').toLowerCase().trim();
    if (needle && state.products.length) {
      const match = state.products.find(p =>
        String(p.title || '').toLowerCase().includes(needle) ||
        String(p.team || '').toLowerCase().includes(needle)
      );
      if (match && match.img_front_url) return match.img_front_url;
    }
    return '';
  }

  function derivePaymentStatus(order) {
    if (order.paymentStatus) return order.paymentStatus;
    const st = String(order.status || '').toLowerCase();
    if (st === 'paid' || st === 'confirmed' || st === 'shipped' || st === 'delivered') return 'Paid';
    if (st === 'cancelled' || st === 'failed') return 'Failed';
    return 'Pending';
  }

  function derivePaymentMethod(order) {
    const raw = String(order.paymentMethod || '').trim();
    if (!raw) return 'Razorpay';
    if (/cod|cash/i.test(raw)) return 'COD';
    if (/upi/i.test(raw)) return 'UPI';
    return raw;
  }

  function clientKeyFor(userId, phone, email, name) {
    if (userId) return 'u:' + userId;
    const p = cleanPhoneForWA(phone);
    if (p) return 'p:' + p;
    if (email) return 'e:' + String(email).toLowerCase().trim();
    return 'n:' + String(name || 'customer').toLowerCase().trim();
  }

  function buildClientsList(profiles, orders) {
    const map = new Map();

    // Seed from registered profiles first
    (profiles || []).forEach(p => {
      const k = clientKeyFor(p.id, p.phone, p.email, p.full_name);
      const addr = [p.address, p.city, p.state, p.pincode].filter(Boolean).join(', ');
      map.set(k, {
        key: k,
        userId: p.id || null,
        name: p.full_name || 'Customer',
        phone: p.phone || '',
        email: p.email || '',
        city: p.city || '',
        address: addr,
        totalOrders: 0,
        totalSpent: 0,
        lastOrderAt: null,
        orders: []
      });
    });

    // Merge all orders into matching client (or create client row if profile absent)
    (orders || []).forEach(o => {
      let k = null;
      if (o.userId && map.has('u:' + o.userId)) {
        k = 'u:' + o.userId;
      } else {
        // Match by phone or email if already in map
        const pNorm = cleanPhoneForWA(o.phone);
        const eNorm = String(o.customerEmail || '').toLowerCase().trim();
        for (const [mk, c] of map.entries()) {
          if ((pNorm && cleanPhoneForWA(c.phone) === pNorm) || (eNorm && c.email.toLowerCase() === eNorm)) {
            k = mk;
            break;
          }
        }
      }
      if (!k) {
        k = clientKeyFor(o.userId, o.phone, o.customerEmail, o.customerName);
      }
      if (!map.has(k)) {
        map.set(k, {
          key: k,
          userId: o.userId || null,
          name: o.customerName || 'Customer',
          phone: o.phone || '',
          email: o.customerEmail || '',
          city: o.city || '',
          address: o.destination || '',
          totalOrders: 0,
          totalSpent: 0,
          lastOrderAt: null,
          orders: []
        });
      }
      const c = map.get(k);
      if ((!c.name || c.name === 'Customer') && o.customerName) c.name = o.customerName;
      if (!c.phone && o.phone) c.phone = o.phone;
      if (!c.email && o.customerEmail) c.email = o.customerEmail;
      if (!c.address && o.destination) c.address = o.destination;

      o._clientKey = k;
      c.orders.push(o);
      c.totalOrders += 1;
      if (o.status !== 'Cancelled') {
        c.totalSpent += Number(o.total || 0);
      }
      if (!c.lastOrderAt || new Date(o.createdAt) > new Date(c.lastOrderAt)) {
        c.lastOrderAt = o.createdAt;
      }
    });

    // Tag repeat customer count on each order
    for (const c of map.values()) {
      c.orders.forEach(o => { o._clientOrderCount = c.totalOrders; });
    }

    return Array.from(map.values()).sort((a, b) => {
      if (b.totalOrders !== a.totalOrders) return b.totalOrders - a.totalOrders;
      return b.totalSpent - a.totalSpent;
    });
  }

  function buildWhatsAppMessage(order, customCourier, customTracking) {
    const itemsTxt = (order.items || []).map(i => {
      const bits = [i.team, i.kitLabel, i.verLabel || 'Fan', `Size ${i.size}`];
      if (i.printLabel) bits.push(`Print: ${i.printLabel}`);
      if (Array.isArray(i.badges) && i.badges.length) bits.push(`Patch: ${i.badges.join(', ')}`);
      bits.push(`x${i.qty || 1}`);
      return '• ' + bits.filter(Boolean).join(' · ');
    }).join('\n');

    const courier = customCourier !== undefined ? customCourier : (order.courierName || '');
    const tracking = customTracking !== undefined ? customTracking : (order.trackingNumber || '');
    const status = order.status || 'Confirmed';

    if (status === 'Shipped') {
      const trackLine = (courier || tracking)
        ? `\nCourier: ${courier || 'Express Partner'}${tracking ? '\nTracking ID: ' + tracking : ''}`
        : '';
      return `Hi ${order.customerName || 'there'}, great news! Your Pereira Jerseys order ${order.id} has been SHIPPED.${trackLine}\n\nItems:\n${itemsTxt}\n\nThank you for shopping with Pereira Jerseys!`;
    }
    if (status === 'Confirmed') {
      return `Hi ${order.customerName || 'there'}, your Pereira Jerseys order ${order.id} (${formatINR(order.total)}) is CONFIRMED and being packed now.\n\nItems:\n${itemsTxt}\n\nWe will share tracking details once dispatched.`;
    }
    if (status === 'Delivered') {
      return `Hi ${order.customerName || 'there'}, your Pereira Jerseys order ${order.id} has been DELIVERED. Hope you love the kit! Reply here anytime if you need anything.`;
    }
    return `Hi ${order.customerName || 'there'}, reaching out from Pereira Jerseys regarding your order ${order.id} (${formatINR(order.total)}).\n\nItems:\n${itemsTxt}`;
  }

  function waUrlFor(phone, message) {
    const num = cleanPhoneForWA(phone);
    if (!num) return '';
    return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
  }

  function nextStatusAction(status) {
    switch (status) {
      case 'Awaiting payment': return { next: 'Paid', label: 'Mark Paid' };
      case 'Paid': return { next: 'Confirmed', label: 'Confirm Order' };
      case 'Confirmed': return { next: 'Shipped', label: 'Mark Shipped' };
      case 'Shipped': return { next: 'Delivered', label: 'Mark Delivered' };
      default: return null;
    }
  }

  // ---------- RENDERERS ----------
  const TAB_META = {
    clients: { title: 'Clients', sub: 'All store customers — tap any client to view their orders' },
    orders: { title: 'Customer Orders', sub: 'Jersey photos, custom prints, patches & one-tap shipping' },
    action: { title: 'Needs Action & Packing', sub: 'Pending confirmations, dispatches & today’s packing list' },
    payments: { title: 'Payments', sub: 'Collections, pending amounts & payment methods' },
    products: { title: 'Products & Stock', sub: 'Add a jersey in 1 minute & track low stock by size' }
  };

  function setTab(tabName) {
    if (!TAB_META[tabName]) tabName = 'clients';
    state.tab = tabName;

    document.querySelectorAll('[data-pja-tab]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.pjaTab === tabName);
    });
    Object.keys(TAB_META).forEach(k => {
      const pane = document.getElementById('pjaPane_' + k);
      if (pane) pane.classList.toggle('active', k === tabName);
    });

    const tEl = document.getElementById('pjaTopbarTitle');
    const sEl = document.getElementById('pjaTopbarSub');
    if (tEl) tEl.textContent = TAB_META[tabName].title;
    if (sEl) sEl.textContent = TAB_META[tabName].sub;

    const scroll = document.getElementById('pjaScroll');
    if (scroll) scroll.scrollTop = 0;

    renderActivePane();
  }

  function updateAlertsAndBadges() {
    const needsAction = state.orders.filter(o => o.status === 'Paid' || o.status === 'Confirmed');
    const newToday = state.orders.filter(o => isToday(o.createdAt) && o.status !== 'Cancelled' && o.status !== 'Delivered');
    const count = needsAction.length;

    ['pjaSideActionBadge', 'pjaMobActionBadge'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = String(count);
      el.classList.toggle('hidden', count === 0);
    });

    const banner = document.getElementById('pjaAlertBanner');
    const msg = document.getElementById('pjaAlertMsg');
    if (banner && msg) {
      if (count > 0) {
        banner.classList.remove('hidden');
        const paidCount = state.orders.filter(o => o.status === 'Paid').length;
        const confCount = state.orders.filter(o => o.status === 'Confirmed').length;
        const parts = [];
        if (newToday.length) parts.push(`${newToday.length} new today`);
        if (paidCount) parts.push(`${paidCount} awaiting confirmation`);
        if (confCount) parts.push(`${confCount} ready to ship`);
        msg.textContent = `Action Needed: ${parts.join(' · ')}`;
      } else {
        banner.classList.add('hidden');
      }
    }
  }

  function renderClientsPane() {
    const tbody = document.getElementById('pjaClientsTbody');
    const emptyEl = document.getElementById('pjaClientsEmpty');
    const tableWrap = document.getElementById('pjaClientsTableWrap');
    if (!tbody) return;

    const q = state.clientSearch.trim().toLowerCase();
    const list = state.clients.filter(c => {
      if (state.clientFilter === 'repeat' && c.totalOrders < 2) return false;
      if (state.clientFilter === 'ordered' && c.totalOrders < 1) return false;
      if (!q) return true;
      return [c.name, c.phone, c.email, c.city, c.address].join(' ').toLowerCase().includes(q);
    });

    const countEl = document.getElementById('pjaClientsCount');
    if (countEl) countEl.textContent = `${list.length} client${list.length === 1 ? '' : 's'}`;

    if (!list.length) {
      if (tableWrap) tableWrap.style.display = 'none';
      if (emptyEl) {
        emptyEl.style.display = 'block';
        emptyEl.innerHTML = `<div class="pja-empty-title">${q ? 'No matching clients' : 'No clients yet'}</div><div class="pja-empty-sub">${q ? 'Try a different name, phone, email, or city.' : 'Clients will appear here automatically as soon as they sign up or place an order.'}</div>`;
      }
      return;
    }

    if (tableWrap) tableWrap.style.display = 'block';
    if (emptyEl) emptyEl.style.display = 'none';

    tbody.innerHTML = list.map(c => {
      const repeatBadge = c.totalOrders >= 2
        ? `<span class="pja-repeat-badge">★ Repeat · ${c.totalOrders}x</span>`
        : '';
      const wa = waUrlFor(c.phone, `Hi ${c.name}, reaching out from Pereira Jerseys!`);
      return `
        <tr class="pja-clickable" data-open-client="${esc(c.key)}" data-client-label="${esc(c.name)}">
          <td data-label="Client">
            <div class="pja-client-name">${esc(c.name)} ${repeatBadge}</div>
            <div class="pja-subtext">${esc(c.email || 'No email')}</div>
          </td>
          <td data-label="Phone">
            <span>${esc(c.phone || '—')}</span>
            ${wa ? `<a href="${esc(wa)}" target="_blank" rel="noopener" class="pja-btn sm whatsapp" data-stop-row style="margin-left:6px;">WA</a>` : ''}
          </td>
          <td data-label="Email">${esc(c.email || '—')}</td>
          <td data-label="City / Address"><span style="max-width:220px;display:inline-block;">${esc(c.address || c.city || '—')}</span></td>
          <td data-label="Orders"><strong>${c.totalOrders}</strong></td>
          <td data-label="Total Spent"><strong style="color:#E7C97B;">${formatINR(c.totalSpent)}</strong></td>
          <td data-label="Last Order">${formatDate(c.lastOrderAt)}</td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('[data-stop-row]').forEach(el => {
      el.addEventListener('click', e => e.stopPropagation());
    });

    tbody.querySelectorAll('[data-open-client]').forEach(row => {
      row.addEventListener('click', () => {
        state.selectedClientKey = row.dataset.openClient;
        state.selectedClientLabel = row.dataset.clientLabel || 'Client';
        state.orderStatusFilter = 'all';
        state.orderSearch = '';
        state.highlightOrderId = null;
        const inp = document.getElementById('pjaOrderSearch');
        if (inp) inp.value = '';
        setTab('orders');
      });
    });
  }

  function renderOrderCardHTML(o) {
    const stepIdx = FLOW_STEPS.indexOf(o.status);
    const nextAct = nextStatusAction(o.status);
    const waLink = waUrlFor(o.phone, buildWhatsAppMessage(o));
    const isRepeat = (o._clientOrderCount || 0) >= 2;
    const isHl = state.highlightOrderId && state.highlightOrderId === o.id;

    const itemsHTML = (o.items || []).map(item => {
      const photo = resolveJerseyPhoto(item);
      const initials = String(item.team || 'PJ').split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || 'PJ';
      const isPlayer = /player/i.test(item.verLabel || item.version || '');
      const badges = Array.isArray(item.badges) ? item.badges.filter(Boolean) : [];
      const lineAmt = Number(item.price || 0) * Number(item.qty || 1);

      return `
        <div class="pja-item-row">
          ${photo
            ? `<img class="pja-item-photo" src="${esc(photo)}" alt="${esc(item.team || 'Jersey')}" loading="lazy" />`
            : `<div class="pja-item-photo-fallback">${esc(initials)}</div>`}
          <div class="pja-item-body">
            <div class="pja-item-title">${esc(item.team || 'Jersey')}${item.kitLabel ? ' — ' + esc(item.kitLabel) : ''}</div>
            <div class="pja-item-tags">
              <span class="pja-tag">Size ${esc(item.size || 'M')}</span>
              <span class="pja-tag ${isPlayer ? 'player' : ''}">${esc(item.verLabel || (isPlayer ? 'Player Version' : 'Fan Version'))}</span>
              <span class="pja-tag">Qty ×${esc(item.qty || 1)}</span>
              ${item.printLabel ? `<span class="pja-tag gold">Print: ${esc(item.printLabel)}</span>` : ''}
              ${badges.length ? `<span class="pja-tag gold">Patch: ${esc(badges.join(', '))}</span>` : ''}
            </div>
          </div>
          <div style="font-weight:800;font-size:14px;color:#F4F1E8;white-space:nowrap;">${lineAmt ? formatINR(lineAmt) : ''}</div>
        </div>
      `;
    }).join('');

    const flowHTML = o.status === 'Cancelled'
      ? `<span class="pja-status pja-status-Cancelled">Order Cancelled</span>`
      : `<div class="pja-flow">${FLOW_STEPS.map((st, idx) => {
          const cls = idx < stepIdx ? 'done' : (idx === stepIdx ? 'current' : '');
          return `<span class="pja-flow-step ${cls}">${st}</span>${idx < FLOW_STEPS.length - 1 ? '<span class="pja-flow-arrow">→</span>' : ''}`;
        }).join('')}</div>`;

    const trackingHTML = (o.courierName || o.trackingNumber)
      ? `<div class="pja-tracking-bar">
           <span>📦 <strong>${esc(o.courierName || 'Courier')}</strong>${o.trackingNumber ? ' · Tracking: <strong>' + esc(o.trackingNumber) + '</strong>' : ''}</span>
           <button type="button" class="pja-btn sm ghost" data-resend-ship="${esc(o.id)}">Send Update</button>
         </div>`
      : '';

    return `
      <div class="pja-order-card ${isHl ? 'highlight' : ''}" data-order-card="${esc(o.id)}">
        <div class="pja-order-head">
          <div>
            <div style="display:flex;align-items:center;flex-wrap:wrap;gap:8px;">
              <span class="pja-order-ref">${esc(o.id)}</span>
              <span class="pja-status pja-status-${esc(String(o.status || 'Paid').replace(/\s+/g, '-'))}">${esc(o.status)}</span>
              ${isRepeat ? `<span class="pja-repeat-badge">★ Repeat</span>` : ''}
            </div>
            <div style="font-size:14px;font-weight:800;color:#FFFFFF;margin-top:5px;">${esc(o.customerName || 'Customer')} · <span style="color:#C9A24B;">${esc(o.phone || 'No phone')}</span></div>
            <div class="pja-subtext">${esc(o.destination || 'No address saved')} · ${formatDate(o.createdAt)} · ${esc(derivePaymentMethod(o))}</div>
          </div>
          <div class="pja-order-amount">
            ${formatINR(o.total)}
            <div class="pja-subtext" style="text-align:right;">${(o.items || []).reduce((s, i) => s + Number(i.qty || 1), 0)} jersey(s)</div>
          </div>
        </div>

        ${flowHTML}
        <div class="pja-items-list">${itemsHTML || '<div class="pja-subtext">No item details saved on this order.</div>'}</div>
        ${trackingHTML}

        <div class="pja-order-foot">
          <div class="pja-order-actions">
            ${nextAct ? `<button type="button" class="pja-btn gold" data-next-status="${esc(nextAct.next)}" data-order-dbid="${esc(o.dbId)}" data-order-ref="${esc(o.id)}">${esc(nextAct.label)} →</button>` : ''}
            ${waLink ? `<a href="${esc(waLink)}" target="_blank" rel="noopener" class="pja-btn whatsapp">WhatsApp Customer</a>` : ''}
          </div>
          ${o.status !== 'Delivered' && o.status !== 'Cancelled'
            ? `<button type="button" class="pja-btn sm danger" data-cancel-order="${esc(o.dbId)}" data-order-ref="${esc(o.id)}">Cancel</button>`
            : ''}
        </div>
      </div>
    `;
  }

  function wireOrderCardActions(container) {
    if (!container) return;

    container.querySelectorAll('[data-next-status]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const nextSt = btn.dataset.nextStatus;
        const dbId = btn.dataset.orderDbid;
        const ref = btn.dataset.orderRef;
        const order = state.orders.find(x => String(x.dbId) === String(dbId) || x.id === ref);
        if (!order) return;

        if (nextSt === 'Shipped') {
          openShipSheet(order);
          return;
        }
        await updateOrderStatus(order, nextSt);
      });
    });

    container.querySelectorAll('[data-cancel-order]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const dbId = btn.dataset.cancelOrder;
        const ref = btn.dataset.orderRef;
        const order = state.orders.find(x => String(x.dbId) === String(dbId) || x.id === ref);
        if (!order) return;
        await updateOrderStatus(order, 'Cancelled');
      });
    });

    container.querySelectorAll('[data-resend-ship]').forEach(btn => {
      btn.addEventListener('click', () => {
        const order = state.orders.find(x => x.id === btn.dataset.resendShip);
        if (order) openNotifySheet(order);
      });
    });
  }

  function renderOrdersPane() {
    const listEl = document.getElementById('pjaOrdersList');
    const filterBar = document.getElementById('pjaClientFilterBar');
    const filterLabel = document.getElementById('pjaClientFilterLabel');
    if (!listEl) return;

    if (filterBar && filterLabel) {
      if (state.selectedClientKey) {
        filterBar.classList.remove('hidden');
        const c = state.clients.find(x => x.key === state.selectedClientKey);
        filterLabel.textContent = c
          ? `Showing orders for ${c.name} (${c.totalOrders} orders · ${formatINR(c.totalSpent)})`
          : `Showing orders for ${state.selectedClientLabel}`;
      } else {
        filterBar.classList.add('hidden');
      }
    }

    document.querySelectorAll('[data-pja-order-filter]').forEach(ch => {
      ch.classList.toggle('active', ch.dataset.pjaOrderFilter === state.orderStatusFilter);
    });

    const q = state.orderSearch.trim().toLowerCase();
    const filtered = state.orders.filter(o => {
      if (state.selectedClientKey && o._clientKey !== state.selectedClientKey) return false;
      if (state.orderStatusFilter === 'needs-action') {
        if (o.status !== 'Paid' && o.status !== 'Confirmed') return false;
      } else if (state.orderStatusFilter !== 'all' && o.status !== state.orderStatusFilter) {
        return false;
      }
      if (!q) return true;
      const itemTxt = (o.items || []).map(i => `${i.team} ${i.kitLabel || ''} ${i.printLabel || ''} ${i.size || ''}`).join(' ');
      return [o.id, o.customerName, o.phone, o.destination, o.status, itemTxt].join(' ').toLowerCase().includes(q);
    });

    if (!filtered.length) {
      listEl.innerHTML = `<div class="pja-empty"><div class="pja-empty-title">No orders found</div><div class="pja-empty-sub">${state.selectedClientKey ? 'This client has not placed any orders yet.' : 'Try clearing your search or status filter.'}</div></div>`;
      return;
    }

    listEl.innerHTML = filtered.map(renderOrderCardHTML).join('');
    wireOrderCardActions(listEl);

    if (state.highlightOrderId) {
      const card = listEl.querySelector(`[data-order-card="${CSS.escape(state.highlightOrderId)}"]`);
      if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function renderActionPane() {
    const queueEl = document.getElementById('pjaActionQueue');
    const packEl = document.getElementById('pjaPackingList');
    if (!queueEl || !packEl) return;

    const pending = state.orders.filter(o => o.status === 'Paid' || o.status === 'Confirmed');
    if (!pending.length) {
      queueEl.innerHTML = `<div class="pja-empty"><div class="pja-empty-title">All caught up!</div><div class="pja-empty-sub">No paid or confirmed orders waiting for action right now.</div></div>`;
    } else {
      queueEl.innerHTML = pending.map(renderOrderCardHTML).join('');
      wireOrderCardActions(queueEl);
    }

    // Today's Packing List: every jersey in Paid/Confirmed orders (prioritizing today's orders)
    const packItems = [];
    pending.forEach(o => {
      (o.items || []).forEach(item => {
        packItems.push({ order: o, item });
      });
    });

    if (!packItems.length) {
      packEl.innerHTML = `<div class="pja-empty"><div class="pja-empty-title">Nothing to pack right now</div><div class="pja-empty-sub">Confirmed and paid jerseys ready for dispatch will list here automatically.</div></div>`;
      return;
    }

    packEl.innerHTML = `<div class="pja-pack-card">${packItems.map(({ order, item }, idx) => {
      const photo = resolveJerseyPhoto(item);
      const badges = Array.isArray(item.badges) ? item.badges.filter(Boolean) : [];
      return `
        <label class="pja-pack-row">
          <input type="checkbox" class="pja-pack-check" data-pack-idx="${idx}" />
          ${photo ? `<img class="pja-item-photo" style="width:46px;height:54px;" src="${esc(photo)}" alt="" />` : ''}
          <div style="flex:1;min-width:0;">
            <div style="font-weight:800;font-size:13.5px;color:#FFFFFF;">${esc(item.team || 'Jersey')} ×${esc(item.qty || 1)} · Size ${esc(item.size || 'M')} · ${esc(item.verLabel || 'Fan')}</div>
            <div class="pja-subtext">${item.printLabel ? 'Print: ' + esc(item.printLabel) + ' · ' : ''}${badges.length ? 'Patch: ' + esc(badges.join(', ')) + ' · ' : ''}${esc(order.id)} · ${esc(order.customerName)} (${esc(order.destination || 'India')})</div>
          </div>
        </label>
      `;
    }).join('')}</div>`;
  }

  function renderPaymentsPane() {
    const tbody = document.getElementById('pjaPaymentsTbody');
    const emptyEl = document.getElementById('pjaPaymentsEmpty');
    const wrap = document.getElementById('pjaPaymentsTableWrap');
    if (!tbody) return;

    let todayCol = 0;
    let pendingAmt = 0;
    let totalCol = 0;

    state.orders.forEach(o => {
      const ps = derivePaymentStatus(o);
      const amt = Number(o.total || 0);
      if (ps === 'Paid') {
        totalCol += amt;
        if (isToday(o.createdAt)) todayCol += amt;
      } else if (ps === 'Pending') {
        pendingAmt += amt;
      }
    });

    const elToday = document.getElementById('pjaPayToday');
    const elPend = document.getElementById('pjaPayPending');
    const elTotal = document.getElementById('pjaPayTotal');
    if (elToday) elToday.textContent = formatINR(todayCol);
    if (elPend) elPend.textContent = formatINR(pendingAmt);
    if (elTotal) elTotal.textContent = formatINR(totalCol);

    document.querySelectorAll('[data-pja-pay-filter]').forEach(ch => {
      ch.classList.toggle('active', ch.dataset.pjaPayFilter === state.paymentFilter);
    });

    const q = state.paymentSearch.trim().toLowerCase();
    const list = state.orders.filter(o => {
      const ps = derivePaymentStatus(o);
      if (state.paymentFilter !== 'all' && ps !== state.paymentFilter) return false;
      if (!q) return true;
      return [o.customerName, o.phone, o.id, derivePaymentMethod(o), ps].join(' ').toLowerCase().includes(q);
    });

    if (!list.length) {
      if (wrap) wrap.style.display = 'none';
      if (emptyEl) {
        emptyEl.style.display = 'block';
        emptyEl.innerHTML = `<div class="pja-empty-title">No payment records found</div><div class="pja-empty-sub">Payments from Razorpay, UPI, and COD orders will appear here.</div>`;
      }
      return;
    }

    if (wrap) wrap.style.display = 'block';
    if (emptyEl) emptyEl.style.display = 'none';

    tbody.innerHTML = list.map(o => {
      const ps = derivePaymentStatus(o);
      const statusCls = ps === 'Paid' ? 'PayPaid' : ps;
      return `
        <tr>
          <td data-label="Customer">
            <div class="pja-client-name">${esc(o.customerName || 'Customer')}</div>
            <div class="pja-subtext">${esc(o.phone || '—')}</div>
          </td>
          <td data-label="Amount"><strong style="color:#E7C97B;">${formatINR(o.total)}</strong></td>
          <td data-label="Date">${formatDate(o.createdAt)}</td>
          <td data-label="Method"><strong>${esc(derivePaymentMethod(o))}</strong></td>
          <td data-label="Status"><span class="pja-status pja-status-${esc(statusCls)}">${esc(ps)}</span></td>
          <td data-label="Order"><button type="button" class="pja-btn sm ghost" data-jump-order="${esc(o.id)}">${esc(o.id)} →</button></td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('[data-jump-order]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.selectedClientKey = null;
        state.orderStatusFilter = 'all';
        state.orderSearch = '';
        state.highlightOrderId = btn.dataset.jumpOrder;
        setTab('orders');
      });
    });
  }

  function normalizeStock(raw) {
    const out = {};
    SIZES.forEach(sz => {
      const v = raw && raw[sz] !== undefined ? Number(raw[sz]) : DEFAULT_STOCK[sz];
      out[sz] = isNaN(v) ? DEFAULT_STOCK[sz] : Math.max(0, Math.floor(v));
    });
    return out;
  }

  function renderProductsPane() {
    const listEl = document.getElementById('pjaProductsList');
    if (!listEl) return;

    if (!state.products.length) {
      listEl.innerHTML = `<div class="pja-empty"><div class="pja-empty-title">No custom drops added yet</div><div class="pja-empty-sub">Use the 1-minute form above to add a jersey and set stock by size.</div></div>`;
      return;
    }

    listEl.innerHTML = state.products.map(p => {
      const stock = normalizeStock(p.stock_by_size);
      const lowSizes = SIZES.filter(sz => stock[sz] <= LOW_STOCK_LIMIT);
      return `
        <div class="pja-prod-row" data-prod-id="${esc(p.id)}">
          <div style="display:flex;align-items:center;gap:12px;flex:1;min-width:240px;">
            <img src="${esc(p.img_front_url)}" alt="${esc(p.title)}" loading="lazy" class="pja-item-photo" style="width:54px;height:66px;" />
            <div style="flex:1;min-width:0;">
              <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;">
                <strong style="font-size:14.5px;color:#FFFFFF;">${esc(p.title)}</strong>
                ${lowSizes.length ? `<span class="pja-status pja-status-Failed">Low Stock: ${esc(lowSizes.join(', '))}</span>` : ''}
              </div>
              <div class="pja-subtext">${esc(p.rack_name || 'Drop')} · Fan ${formatINR(p.fan_price || 999)} / Player ${formatINR(p.player_price || 1499)}</div>
              <div class="pja-size-pills">
                ${SIZES.map(sz => {
                  const val = stock[sz];
                  const cls = val === 0 ? 'out' : (val <= LOW_STOCK_LIMIT ? 'low' : '');
                  return `<label class="pja-size-pill ${cls}"><span>${sz}</span><input type="number" min="0" max="999" value="${val}" data-stock-prod="${esc(p.id)}" data-stock-size="${sz}" /></label>`;
                }).join('')}
              </div>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="pja-btn sm gold" data-save-stock="${esc(p.id)}">Save Stock</button>
            <button type="button" class="pja-btn sm danger" data-del-prod="${esc(p.id)}" data-del-title="${esc(p.title)}">Remove</button>
          </div>
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('[data-save-stock]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const pid = btn.dataset.saveStock;
        const nextStock = {};
        SIZES.forEach(sz => {
          const inp = listEl.querySelector(`[data-stock-prod="${CSS.escape(pid)}"][data-stock-size="${sz}"]`);
          nextStock[sz] = Math.max(0, parseInt(inp ? inp.value : '0', 10) || 0);
        });
        const prod = state.products.find(x => String(x.id) === String(pid));
        if (prod) prod.stock_by_size = nextStock;

        if (!state.mockMode && getAuth().supabase) {
          const { error } = await getAuth().supabase.from('products').update({ stock_by_size: nextStock }).eq('id', pid);
          if (error) {
            toast('Stock saved locally (run admin SQL to persist stock_by_size in Supabase).');
          } else {
            toast('Stock updated!');
          }
        } else {
          toast('Stock updated!');
        }
        renderProductsPane();
      });
    });

    listEl.querySelectorAll('[data-del-prod]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const pid = btn.dataset.delProd;
        const title = btn.dataset.delTitle || 'Jersey';
        if (!state.mockMode && getAuth().supabase) {
          const { error } = await getAuth().supabase.from('products').delete().eq('id', pid);
          if (error) {
            toast(getBridge().friendlyError ? getBridge().friendlyError(error, 'Could not remove jersey.') : 'Could not remove jersey.');
            return;
          }
          if (getBridge().refreshStorefrontDrops) await getBridge().refreshStorefrontDrops();
        }
        state.products = state.products.filter(x => String(x.id) !== String(pid));
        toast(`Removed ${title}`);
        renderProductsPane();
      });
    });
  }

  function renderActivePane() {
    updateAlertsAndBadges();
    if (state.tab === 'clients') renderClientsPane();
    else if (state.tab === 'orders') renderOrdersPane();
    else if (state.tab === 'action') renderActionPane();
    else if (state.tab === 'payments') renderPaymentsPane();
    else if (state.tab === 'products') renderProductsPane();
  }

  // ---------- STATUS UPDATE & SHIPPING SHEETS ----------
  async function updateOrderStatus(order, newStatus, extra = {}) {
    const prev = order.status;
    order.status = newStatus;
    if (extra.courierName !== undefined) order.courierName = extra.courierName;
    if (extra.trackingNumber !== undefined) order.trackingNumber = extra.trackingNumber;
    if (newStatus === 'Paid' || newStatus === 'Confirmed' || newStatus === 'Shipped' || newStatus === 'Delivered') {
      order.paymentStatus = 'Paid';
    } else if (newStatus === 'Cancelled') {
      order.paymentStatus = 'Failed';
    }

    if (!state.mockMode && getAuth().supabase) {
      const sb = getAuth().supabase;
      const payload = { status: newStatus };
      if (extra.courierName !== undefined) payload.courier_name = extra.courierName;
      if (extra.trackingNumber !== undefined) payload.tracking_number = extra.trackingNumber;
      if (newStatus === 'Shipped') payload.shipped_at = new Date().toISOString();

      let { error } = await sb.from('orders').update(payload).eq('id', order.dbId);
      // Graceful fallback if optional courier_name/tracking_number/shipped_at columns not migrated yet
      if (error && (payload.courier_name !== undefined || payload.tracking_number !== undefined || payload.shipped_at !== undefined)) {
        const retry = await sb.from('orders').update({ status: newStatus }).eq('id', order.dbId);
        error = retry.error;
      }
      if (error) {
        order.status = prev;
        toast(getBridge().friendlyError ? getBridge().friendlyError(error, 'Could not update status.') : 'Could not update status.');
        renderActivePane();
        return false;
      }
    }

    toast(`Order ${order.id} marked ${newStatus}`);
    renderActivePane();
    return true;
  }

  function openShipSheet(order) {
    state.shippingOrder = order;
    const sheet = document.getElementById('pjaShipSheet');
    const title = document.getElementById('pjaShipTitle');
    const cInp = document.getElementById('pjaShipCourier');
    const tInp = document.getElementById('pjaShipTracking');
    if (title) title.textContent = `Ship Order ${order.id} · ${order.customerName}`;
    if (cInp) cInp.value = order.courierName || '';
    if (tInp) tInp.value = order.trackingNumber || '';
    if (sheet) sheet.classList.add('open');
  }

  function closeShipSheet() {
    const sheet = document.getElementById('pjaShipSheet');
    if (sheet) sheet.classList.remove('open');
    state.shippingOrder = null;
  }

  function openNotifySheet(order) {
    const sheet = document.getElementById('pjaNotifySheet');
    const preview = document.getElementById('pjaNotifyPreview');
    const waBtn = document.getElementById('pjaNotifyWaBtn');
    const mailBtn = document.getElementById('pjaNotifyMailBtn');
    const msg = buildWhatsAppMessage(order);

    if (preview) preview.textContent = msg;
    if (waBtn) {
      const url = waUrlFor(order.phone, msg);
      if (url) {
        waBtn.href = url;
        waBtn.style.display = 'inline-flex';
      } else {
        waBtn.style.display = 'none';
      }
    }
    if (mailBtn) {
      const subj = `Your Pereira Jerseys Order ${order.id} is Shipped!`;
      if (order.customerEmail) {
        mailBtn.href = `mailto:${encodeURIComponent(order.customerEmail)}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(msg)}`;
        mailBtn.style.display = 'inline-flex';
      } else {
        mailBtn.href = `mailto:?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(msg)}`;
        mailBtn.style.display = 'inline-flex';
      }
    }
    if (sheet) sheet.classList.add('open');
  }

  // ---------- LIVE DATA LOAD FROM SUPABASE ----------
  async function render() {
    const auth = getAuth();
    const bridge = getBridge();
    if (!auth.requireRole || !auth.requireRole('admin') || !auth.supabase) {
      if (bridge.closeAllAuthModals) bridge.closeAllAuthModals();
      return;
    }

    state.mockMode = false;
    const s = auth.getSession();
    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    const initials = String(s.name || 'AD').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || 'AD';
    setTxt('pjAdminAvatar', initials);
    setTxt('pjAdminName', s.name || 'Owner');
    setTxt('pjAdminEmail', s.email || '');

    const sb = auth.supabase;
    const [ordersRes, profilesRes, dropsRows] = await Promise.all([
      sb.from('orders').select('*').order('created_at', { ascending: false }),
      sb.from('profiles').select('*').order('created_at', { ascending: false }),
      bridge.fetchSupabaseDrops ? bridge.fetchSupabaseDrops() : Promise.resolve([])
    ]);

    if (ordersRes.error || profilesRes.error) {
      toast(bridge.friendlyError ? bridge.friendlyError(ordersRes.error || profilesRes.error, 'Could not load store data.') : 'Could not load store data.');
      return;
    }

    const mapper = bridge.mapOrder || (r => ({
      dbId: r.id,
      id: r.order_ref,
      userId: r.user_id,
      customerName: r.customer_name,
      customerEmail: r.customer_email || '',
      phone: r.phone,
      city: r.city || '',
      destination: [r.address, r.city, r.state, r.pincode, r.country].filter(Boolean).join(', '),
      paymentMethod: r.payment_method,
      paymentStatus: r.payment_status || '',
      courierName: r.courier_name || '',
      trackingNumber: r.tracking_number || '',
      shippedAt: r.shipped_at || null,
      total: Number(r.total || 0),
      status: r.status || 'Awaiting payment',
      createdAt: r.created_at,
      items: Array.isArray(r.items) ? r.items : []
    }));

    state.orders = (ordersRes.data || []).map(mapper);
    state.profiles = profilesRes.data || [];
    state.products = dropsRows || [];
    state.clients = buildClientsList(state.profiles, state.orders);

    setTab(state.tab || 'clients');
  }

  // ---------- MOCK DATA MODE (FOR HEADLESS QA VERIFICATION ONLY) ----------
  function openWithMockData(initialTab) {
    state.mockMode = true;
    const nowIso = new Date().toISOString();
    const yestIso = new Date(Date.now() - 86400000).toISOString();
    const wkIso = new Date(Date.now() - 5 * 86400000).toISOString();

    state.profiles = [
      { id: 'c1', full_name: 'Rohan Kulkarni', phone: '9822104512', email: 'rohan.k@gmail.com', address: '14 FC Road', city: 'Pune', state: 'Maharashtra', pincode: '411004' },
      { id: 'c2', full_name: 'Aarav Mehta', phone: '9819203344', email: 'aarav.mehta@gmail.com', address: 'Bandra West', city: 'Mumbai', state: 'Maharashtra', pincode: '400050' },
      { id: 'c3', full_name: 'Siddharth Nair', phone: '9945128890', email: 'sid.nair@outlook.com', address: 'Indiranagar 100ft Rd', city: 'Bengaluru', state: 'Karnataka', pincode: '560038' }
    ];

    state.orders = [
      {
        dbId: 'ord-1', id: 'PJ-2701-8841', userId: 'c1', customerName: 'Rohan Kulkarni', customerEmail: 'rohan.k@gmail.com',
        phone: '9822104512', city: 'Pune', destination: '14 FC Road, Pune, Maharashtra, 411004',
        paymentMethod: 'Razorpay', paymentStatus: 'Paid', courierName: '', trackingNumber: '',
        total: 1899, status: 'Paid', createdAt: nowIso,
        items: [{
          team: 'Real Madrid 26/27 Home', textureKey: 'real_madrid_home', kitLabel: 'Home 26/27',
          verLabel: 'Player Version', size: 'L', printLabel: 'BELLINGHAM #5', badges: ['UCL Patch'], qty: 1, price: 1899
        }]
      },
      {
        dbId: 'ord-2', id: 'PJ-2701-8839', userId: 'c2', customerName: 'Aarav Mehta', customerEmail: 'aarav.mehta@gmail.com',
        phone: '9819203344', city: 'Mumbai', destination: 'Bandra West, Mumbai, Maharashtra, 400050',
        paymentMethod: 'UPI', paymentStatus: 'Paid', courierName: '', trackingNumber: '',
        total: 1149, status: 'Confirmed', createdAt: nowIso,
        items: [{
          team: 'Barcelona', textureKey: 'barcelona', kitLabel: 'Home 25/26',
          verLabel: 'Fan Version', size: 'M', printLabel: 'YAMAL #19', badges: ['La Liga Patch'], qty: 1, price: 1149
        }]
      },
      {
        dbId: 'ord-3', id: 'PJ-2612-8790', userId: 'c1', customerName: 'Rohan Kulkarni', customerEmail: 'rohan.k@gmail.com',
        phone: '9822104512', city: 'Pune', destination: '14 FC Road, Pune, Maharashtra, 411004',
        paymentMethod: 'Razorpay', paymentStatus: 'Paid', courierName: 'BlueDart', trackingNumber: 'BD78451209IN',
        total: 999, status: 'Shipped', createdAt: yestIso,
        items: [{
          team: 'Real Madrid Away', textureKey: 'real_madrid_away', kitLabel: 'Away 25/26',
          verLabel: 'Fan Version', size: 'L', printLabel: '', badges: [], qty: 1, price: 999
        }]
      },
      {
        dbId: 'ord-4', id: 'PJ-2612-8712', userId: 'c3', customerName: 'Siddharth Nair', customerEmail: 'sid.nair@outlook.com',
        phone: '9945128890', city: 'Bengaluru', destination: 'Indiranagar 100ft Rd, Bengaluru, Karnataka, 560038',
        paymentMethod: 'COD', paymentStatus: 'Pending', courierName: '', trackingNumber: '',
        total: 1499, status: 'Awaiting payment', createdAt: wkIso,
        items: [{
          team: 'Manchester United 26/27 Home', textureKey: 'man_utd', kitLabel: 'Home 26/27',
          verLabel: 'Player Version', size: 'XL', printLabel: 'FERNANDES #8', badges: ['PL Patch'], qty: 1, price: 1499
        }]
      }
    ];

    state.products = [
      {
        id: 'prod-1', title: 'Real Madrid 26/27 Home', team: 'Real Madrid', rack_name: 'La Liga',
        fan_price: 999, player_price: 1499, img_front_url: 'images/rail__real-madrid-26-27-home__front.webp',
        stock_by_size: { S: 6, M: 2, L: 9, XL: 1, XXL: 0 }
      }
    ];

    state.clients = buildClientsList(state.profiles, state.orders);

    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    setTxt('pjAdminAvatar', 'AB');
    setTxt('pjAdminName', 'Abhijeet (Owner)');
    setTxt('pjAdminEmail', 'owner@pereirajerseys.in');

    const modal = document.getElementById('pjAdminModal');
    if (modal) modal.classList.add('open');
    document.body.classList.add('pj-modal-open');
    setTab(initialTab || 'clients');
  }

  // ---------- EVENT WIRING ----------
  function bindEvents() {
    // Sidebar + Mobile bottom nav tabs
    document.querySelectorAll('[data-pja-tab]').forEach(btn => {
      btn.addEventListener('click', () => setTab(btn.dataset.pjaTab));
    });

    // Alert banner -> Needs Action
    document.getElementById('pjaAlertBtn')?.addEventListener('click', () => setTab('action'));

    // Refresh button
    document.getElementById('pjaRefreshBtn')?.addEventListener('click', () => {
      if (state.mockMode) { renderActivePane(); toast('Refreshed'); }
      else render();
    });

    // Close / Logout buttons
    document.getElementById('pjAdminCloseBtn')?.addEventListener('click', () => {
      if (getBridge().closeAllAuthModals) getBridge().closeAllAuthModals();
      else {
        document.getElementById('pjAdminModal')?.classList.remove('open');
        document.body.classList.remove('pj-modal-open');
      }
    });
    document.getElementById('pjAdminLogoutBtn')?.addEventListener('click', () => {
      if (getBridge().signOut) getBridge().signOut();
    });

    // Clients search & filter
    document.getElementById('pjaClientSearch')?.addEventListener('input', e => {
      state.clientSearch = e.target.value || '';
      renderClientsPane();
    });
    document.querySelectorAll('[data-pja-client-filter]').forEach(ch => {
      ch.addEventListener('click', () => {
        state.clientFilter = ch.dataset.pjaClientFilter;
        document.querySelectorAll('[data-pja-client-filter]').forEach(b => b.classList.toggle('active', b === ch));
        renderClientsPane();
      });
    });

    // Orders search, filter & clear client filter
    document.getElementById('pjaOrderSearch')?.addEventListener('input', e => {
      state.orderSearch = e.target.value || '';
      renderOrdersPane();
    });
    document.querySelectorAll('[data-pja-order-filter]').forEach(ch => {
      ch.addEventListener('click', () => {
        state.orderStatusFilter = ch.dataset.pjaOrderFilter;
        state.highlightOrderId = null;
        renderOrdersPane();
      });
    });
    document.getElementById('pjaClearClientFilter')?.addEventListener('click', () => {
      state.selectedClientKey = null;
      state.selectedClientLabel = '';
      renderOrdersPane();
    });

    // Payments search & filter
    document.getElementById('pjaPaymentSearch')?.addEventListener('input', e => {
      state.paymentSearch = e.target.value || '';
      renderPaymentsPane();
    });
    document.querySelectorAll('[data-pja-pay-filter]').forEach(ch => {
      ch.addEventListener('click', () => {
        state.paymentFilter = ch.dataset.pjaPayFilter;
        renderPaymentsPane();
      });
    });

    // Packing list Copy & Print
    document.getElementById('pjaCopyPackingBtn')?.addEventListener('click', () => {
      const pending = state.orders.filter(o => o.status === 'Paid' || o.status === 'Confirmed');
      const lines = ['PEREIRA JERSEYS — PACKING LIST (' + formatDate(new Date().toISOString()) + ')'];
      pending.forEach(o => {
        (o.items || []).forEach(i => {
          lines.push(`[ ] ${i.team} · Size ${i.size} · ${i.verLabel || 'Fan'} x${i.qty || 1}${i.printLabel ? ' · Print: ' + i.printLabel : ''} — ${o.id} (${o.customerName}, ${o.destination})`);
        });
      });
      if (navigator.clipboard) navigator.clipboard.writeText(lines.join('\n')).catch(() => {});
      toast('Packing list copied!');
    });

    // Ship Order Sheet
    const courierRow = document.getElementById('pjaCourierPresets');
    if (courierRow) {
      courierRow.innerHTML = COURIER_PRESETS.map(c => `<button type="button" class="pja-chip" data-courier-pick="${esc(c)}">${esc(c)}</button>`).join('');
      courierRow.querySelectorAll('[data-courier-pick]').forEach(b => {
        b.addEventListener('click', () => {
          const inp = document.getElementById('pjaShipCourier');
          if (inp) inp.value = b.dataset.courierPick;
        });
      });
    }
    document.getElementById('pjaShipCancelBtn')?.addEventListener('click', closeShipSheet);
    document.getElementById('pjaShipForm')?.addEventListener('submit', async e => {
      e.preventDefault();
      const order = state.shippingOrder;
      if (!order) return;
      const courier = (document.getElementById('pjaShipCourier')?.value || '').trim();
      const tracking = (document.getElementById('pjaShipTracking')?.value || '').trim();
      const ok = await updateOrderStatus(order, 'Shipped', { courierName: courier, trackingNumber: tracking });
      closeShipSheet();
      if (ok) openNotifySheet(order);
    });

    // Notify Sheet
    document.getElementById('pjaNotifyCloseBtn')?.addEventListener('click', () => {
      document.getElementById('pjaNotifySheet')?.classList.remove('open');
    });
    document.getElementById('pjaNotifyCopyBtn')?.addEventListener('click', () => {
      const txt = document.getElementById('pjaNotifyPreview')?.textContent || '';
      if (navigator.clipboard && txt) navigator.clipboard.writeText(txt).catch(() => {});
      toast('Message copied!');
    });

    // Add Jersey (1-Min) Form
    document.getElementById('pjAdminAddJerseyForm')?.addEventListener('submit', async e => {
      e.preventDefault();
      const auth = getAuth();
      const bridge = getBridge();
      const title = (document.getElementById('pjCatTitle')?.value || '').trim();
      const team = (document.getElementById('pjCatTeam')?.value || '').trim();
      const leagueVal = (document.getElementById('pjCatLeague')?.value || 'premier-league|Premier League').split('|');
      const fanPrice = Number(document.getElementById('pjCatPrice')?.value || 999);
      const frontFile = document.getElementById('pjCatImgFront')?.files?.[0];
      const detailFile = document.getElementById('pjCatImgDetail')?.files?.[0];
      const msgEl = document.getElementById('pjCatMsg');
      const setMsg = (txt, ok) => {
        if (!msgEl) return;
        msgEl.textContent = txt;
        msgEl.style.color = ok ? '#86EFAC' : '#FCA5A5';
      };

      const stockBySize = {};
      SIZES.forEach(sz => {
        stockBySize[sz] = Math.max(0, parseInt(document.getElementById('pjStock_' + sz)?.value || '0', 10) || 0);
      });

      if (!title || !team || !frontFile) {
        setMsg('Enter jersey title, team name, and front photo.', false);
        return;
      }

      const submitBtn = e.target.querySelector('button[type="submit"]');
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Saving...'; }

      try {
        const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        if (!state.mockMode && auth.supabase && bridge.uploadProductImage) {
          const imgFrontUrl = await bridge.uploadProductImage(frontFile, `${slug}-front`);
          const imgBackUrl = detailFile ? await bridge.uploadProductImage(detailFile, `${slug}-back`) : imgFrontUrl;
          const row = {
            sku: slug, title, team, rack_id: leagueVal[0], rack_name: leagueVal[1],
            kit_label: 'New Drop', fan_price: fanPrice, player_price: Math.max(fanPrice + 500, 1499),
            img_front_url: imgFrontUrl, img_back_url: imgBackUrl, active: true,
            stock_by_size: stockBySize
          };
          let { error } = await auth.supabase.from('products').insert(row);
          if (error && /stock_by_size/i.test(error.message || '')) {
            delete row.stock_by_size;
            const retry = await auth.supabase.from('products').insert(row);
            error = retry.error;
          }
          if (error) throw error;
          if (bridge.refreshStorefrontDrops) await bridge.refreshStorefrontDrops();
          await render();
        } else {
          state.products.unshift({
            id: 'prod-' + Date.now(), title, team, rack_name: leagueVal[1],
            fan_price: fanPrice, player_price: Math.max(fanPrice + 500, 1499),
            img_front_url: 'images/rail__real-madrid-26-27-home__front.webp',
            stock_by_size: stockBySize
          });
          renderProductsPane();
        }
        e.target.reset();
        SIZES.forEach(sz => {
          const inp = document.getElementById('pjStock_' + sz);
          if (inp) inp.value = String(DEFAULT_STOCK[sz]);
        });
        setMsg(`✓ Added "${title}"`, true);
        toast(`Added ${title}`);
      } catch (err) {
        setMsg(bridge.friendlyError ? bridge.friendlyError(err, 'Could not add jersey.') : 'Could not add jersey.', false);
      } finally {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = '+ Add Jersey'; }
      }
    });
  }

  bindEvents();

  window.PereiraAdmin = {
    render,
    setTab,
    openWithMockData
  };
})();
