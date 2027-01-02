// =========================================================================
// PEREIRA JERSEYS — OWNER ADMIN PANEL (iOS DESIGN, UNLIMITED STOCK)
// Business-only operations: Clients, Customer Orders (with photos & shipping),
// Needs Action & Today's Packing List, Payments, Minimal Products (Show/Hide).
// =========================================================================
(function initPereiraAdmin() {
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
    productSearch: '',
    productTeam: null,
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

    (orders || []).forEach(o => {
      let k = null;
      if (o.userId && map.has('u:' + o.userId)) {
        k = 'u:' + o.userId;
      } else {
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
    clients: { title: 'Clients', sub: 'Tap any client to view their orders' },
    orders: { title: 'Orders', sub: 'Jersey photos, custom prints, patches & shipping' },
    action: { title: 'Needs Action', sub: 'Pending confirmations & today’s packing list' },
    payments: { title: 'Payments', sub: 'Collections, pending amounts & payment methods' },
    products: { title: 'Products', sub: 'Add jerseys, show/hide, or remove drops' }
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

    if (tabName === 'products') {
      const u = new URLSearchParams(location.search);
      if (u.get('q') != null) state.productSearch = u.get('q') || '';
      const ts = u.get('team');
      if (ts) {
        const teams = {};
        state.products.forEach(p => { const t = prodCanon(p.team); teams[prodSlug(t)] = t; });
        state.productTeam = teams[ts] || state.productTeam;
      }
      const inp = document.getElementById('pjAdminProductSearchInput');
      if (inp && inp.value !== state.productSearch) inp.value = state.productSearch;
    }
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
        if (paidCount) parts.push(`${paidCount} to confirm`);
        if (confCount) parts.push(`${confCount} to ship`);
        msg.textContent = parts.join(' · ');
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
        emptyEl.innerHTML = `<div class="pja-empty-title">${q ? 'No Matching Clients' : 'No Clients Yet'}</div><div class="pja-empty-sub">${q ? 'Try another name, phone, email, or city.' : 'Clients appear here automatically after sign-up or checkout.'}</div>`;
      }
      return;
    }

    if (tableWrap) tableWrap.style.display = 'block';
    if (emptyEl) emptyEl.style.display = 'none';

    tbody.innerHTML = list.map(c => {
      const repeatBadge = c.totalOrders >= 2
        ? `<span class="pja-repeat-badge">Repeat · ${c.totalOrders}×</span>`
        : '';
      const wa = waUrlFor(c.phone, `Hi ${c.name}, reaching out from Pereira Jerseys!`);
      return `
        <tr class="pja-clickable" data-open-client="${esc(c.key)}" data-client-label="${esc(c.name)}">
          <td data-label="Client">
            <div>
              <div class="pja-client-name">${esc(c.name)} ${repeatBadge}</div>
              <div class="pja-subtext">${esc(c.email || 'No email')}</div>
            </div>
            <span class="pja-chevron" aria-hidden="true">›</span>
          </td>
          <td data-label="Phone">
            <span class="pja-phone-cell">
              <span>${esc(c.phone || '—')}</span>
              ${wa ? `<a href="${esc(wa)}" target="_blank" rel="noopener" class="pja-btn sm whatsapp" data-stop-row>WhatsApp</a>` : ''}
            </span>
          </td>
          <td data-label="Email">${esc(c.email || '—')}</td>
          <td data-label="Address"><span class="pja-addr-text">${esc(c.address || c.city || '—')}</span></td>
          <td data-label="Orders"><strong>${c.totalOrders}</strong></td>
          <td data-label="Total Spent"><strong>${formatINR(c.totalSpent)}</strong></td>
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
            <div class="pja-item-title">${esc(item.team || 'Jersey')}${item.kitLabel ? ' · ' + esc(item.kitLabel) : ''}</div>
            <div class="pja-item-tags">
              <span class="pja-tag">Size ${esc(item.size || 'M')}</span>
              <span class="pja-tag ${isPlayer ? 'accent' : ''}">${esc(item.verLabel || (isPlayer ? 'Player Version' : 'Fan Version'))}</span>
              <span class="pja-tag">Qty ${esc(item.qty || 1)}</span>
              ${item.printLabel ? `<span class="pja-tag accent">Print: ${esc(item.printLabel)}</span>` : ''}
              ${badges.length ? `<span class="pja-tag accent">Patch: ${esc(badges.join(', '))}</span>` : ''}
            </div>
          </div>
          <div style="font-weight:700;font-size:15px;color:#000000;white-space:nowrap;font-variant-numeric:tabular-nums;">${lineAmt ? formatINR(lineAmt) : ''}</div>
        </div>
      `;
    }).join('');

    const flowHTML = o.status === 'Cancelled'
      ? `<span class="pja-status pja-status-Cancelled">Order Cancelled</span>`
      : `<div class="pja-flow">${FLOW_STEPS.map((st, idx) => {
          const cls = idx < stepIdx ? 'done' : (idx === stepIdx ? 'current' : '');
          return `<span class="pja-flow-step ${cls}">${st}</span>${idx < FLOW_STEPS.length - 1 ? '<span class="pja-flow-arrow">›</span>' : ''}`;
        }).join('')}</div>`;

    const trackingHTML = (o.courierName || o.trackingNumber)
      ? `<div class="pja-tracking-bar">
           <span><strong>${esc(o.courierName || 'Courier')}</strong>${o.trackingNumber ? ' · Tracking: <strong>' + esc(o.trackingNumber) + '</strong>' : ''}</span>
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
              ${isRepeat ? `<span class="pja-repeat-badge">Repeat</span>` : ''}
            </div>
            <div style="font-size:15px;font-weight:600;color:#000000;margin-top:5px;">${esc(o.customerName || 'Customer')} · <span style="color:#007AFF;">${esc(o.phone || 'No phone')}</span></div>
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
            ${nextAct ? `<button type="button" class="pja-btn primary" data-next-status="${esc(nextAct.next)}" data-order-dbid="${esc(o.dbId)}" data-order-ref="${esc(o.id)}">${esc(nextAct.label)}</button>` : ''}
            ${waLink ? `<a href="${esc(waLink)}" target="_blank" rel="noopener" class="pja-btn whatsapp">WhatsApp</a>` : ''}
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
          ? `${c.name} · ${c.totalOrders} orders · ${formatINR(c.totalSpent)}`
          : state.selectedClientLabel;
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
      listEl.innerHTML = `<div class="pja-empty"><div class="pja-empty-title">No Orders Found</div><div class="pja-empty-sub">${state.selectedClientKey ? 'This client has not placed any orders yet.' : 'Try clearing your search or status filter.'}</div></div>`;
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
      queueEl.innerHTML = `<div class="pja-empty"><div class="pja-empty-title">All Caught Up</div><div class="pja-empty-sub">No paid or confirmed orders waiting for action right now.</div></div>`;
    } else {
      queueEl.innerHTML = pending.map(renderOrderCardHTML).join('');
      wireOrderCardActions(queueEl);
    }

    const packItems = [];
    pending.forEach(o => {
      (o.items || []).forEach(item => {
        packItems.push({ order: o, item });
      });
    });

    if (!packItems.length) {
      packEl.innerHTML = `<div class="pja-empty"><div class="pja-empty-title">Nothing to Pack</div><div class="pja-empty-sub">Paid and confirmed jerseys ready for dispatch appear here automatically.</div></div>`;
      return;
    }

    packEl.innerHTML = `<div class="pja-pack-card">${packItems.map(({ order, item }, idx) => {
      const photo = resolveJerseyPhoto(item);
      const badges = Array.isArray(item.badges) ? item.badges.filter(Boolean) : [];
      return `
        <label class="pja-pack-row">
          <input type="checkbox" class="pja-pack-check" data-pack-idx="${idx}" />
          ${photo ? `<img class="pja-item-photo" style="width:44px;height:52px;" src="${esc(photo)}" alt="" />` : ''}
          <div style="flex:1;min-width:0;">
            <div style="font-weight:600;font-size:14px;color:#000000;">${esc(item.team || 'Jersey')} ×${esc(item.qty || 1)} · Size ${esc(item.size || 'M')} · ${esc(item.verLabel || 'Fan')}</div>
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
        emptyEl.innerHTML = `<div class="pja-empty-title">No Payment Records</div><div class="pja-empty-sub">Payments from Razorpay, UPI, and COD orders appear here.</div>`;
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
            <div>
              <div class="pja-client-name">${esc(o.customerName || 'Customer')}</div>
              <div class="pja-subtext">${esc(o.phone || '—')}</div>
            </div>
          </td>
          <td data-label="Amount"><strong>${formatINR(o.total)}</strong></td>
          <td data-label="Date">${formatDate(o.createdAt)}</td>
          <td data-label="Method">${esc(derivePaymentMethod(o))}</td>
          <td data-label="Status"><span class="pja-status pja-status-${esc(statusCls)}">${esc(ps)}</span></td>
          <td data-label="Order"><button type="button" class="pja-btn sm tinted" data-jump-order="${esc(o.id)}">${esc(o.id)} ›</button></td>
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

  /* Admin product search (user-requested 2027-01-02): typing search +
     team logo picker over existing jerseys, combined, with counts.
     URL: /admin/products?team=<slug>&q=<query> (replace while typing,
     push on team pick). Edit/show-hide/delete/add unchanged. */
  function prodCanon(t) {
    return window.__pjCanonTeam ? window.__pjCanonTeam(t) : String(t || '').trim();
  }
  function prodSlug(team) {
    return window.__pjTeamSlug ? window.__pjTeamSlug(team)
      : String(team || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }
  function syncProductSearchUrl(pushIt) {
    if (!/^\/admin/.test(location.pathname)) return;
    const u = new URLSearchParams();
    if (state.productTeam) u.set('team', prodSlug(state.productTeam));
    if (state.productSearch.trim()) u.set('q', state.productSearch.trim());
    const url = '/admin/products' + (u.toString() ? '?' + u.toString() : '');
    if (location.pathname + location.search === url) return;
    try {
      if (pushIt) history.pushState({ pjFilter: url }, '', url);
      else history.replaceState({ pjFilter: url }, '', url);
    } catch (e) {}
  }
  function ensureProductSearchUI() {
    const listEl = document.getElementById('pjaProductsList');
    if (!listEl) return null;
    let ui = document.getElementById('pjAdminProductSearch');
    if (!ui) {
      ui = document.createElement('div');
      ui.id = 'pjAdminProductSearch';
      ui.innerHTML = `
        <div style="display:flex;gap:8px;align-items:center;margin:4px 0 8px;">
          <input type="search" class="pja-search" id="pjAdminProductSearchInput" placeholder="Search existing jerseys by title, team, SKU, category..." style="flex:1;" />
          <button type="button" class="pja-btn sm" id="pjAdminProductSearchClear">Clear</button>
        </div>
        <div id="pjAdminProductTeams" style="display:flex;gap:8px;overflow-x:auto;padding:4px 2px 8px;scrollbar-width:none;"></div>
        <div id="pjAdminProductCount" style="font-size:13px;font-weight:700;color:#555;margin:2px 0 10px;"></div>`;
      listEl.parentNode.insertBefore(ui, listEl);
      const input = ui.querySelector('#pjAdminProductSearchInput');
      input.value = state.productSearch;
      let timer = null;
      input.addEventListener('input', () => {
        state.productSearch = input.value || '';
        clearTimeout(timer);
        timer = setTimeout(() => syncProductSearchUrl(false), 300);
        renderProductsPane();
      });
      input.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); syncProductSearchUrl(true); }
      });
      ui.querySelector('#pjAdminProductSearchClear').addEventListener('click', () => {
        state.productSearch = ''; state.productTeam = null; input.value = '';
        syncProductSearchUrl(true);
        renderProductsPane();
      });
    }
    return ui;
  }
  function renderProductTeamPicker() {
    const row = document.getElementById('pjAdminProductTeams');
    if (!row) return;
    const counts = {};
    state.products.forEach(p => {
      const t = prodCanon(p.team);
      if (t) counts[t] = (counts[t] || 0) + 1;
    });
    const logos = window.__pjTeamLogos || {};
    const display = window.__pjTeamDisplay || {};
    row.innerHTML = '';
    Object.keys(counts).sort((a, b) => (display[a] || a).localeCompare(display[b] || b)).forEach(team => {
      const on = state.productTeam === team;
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.pjAdminTeam = team;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.title = `${display[team] || team} (${counts[team]})`;
      b.style.cssText = `flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:2px;width:62px;padding:6px 2px;border-radius:14px;border:2px solid ${on ? '#111' : 'transparent'};background:${on ? 'rgba(0,0,0,.06)' : 'transparent'};cursor:pointer`;
      b.innerHTML = (logos[team]
        ? `<img src="${logos[team]}" alt="" style="width:36px;height:36px;object-fit:contain">`
        : `<span style="width:36px;height:36px;border-radius:50%;background:#eee;display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:800;text-align:center;padding:2px">${esc((display[team] || team).toUpperCase())}</span>`)
        + `<span style="font-size:10px;font-weight:700;line-height:1.1;text-align:center">${esc(display[team] || team)}</span>`
        + `<span style="font-size:10px;color:#888">${counts[team]}</span>`;
      b.addEventListener('click', () => {
        state.productTeam = on ? null : team;
        syncProductSearchUrl(true);
        renderProductsPane();
      });
      row.appendChild(b);
    });
  }
  function filteredProducts() {
    const q = state.productSearch.trim().toLowerCase();
    return state.products.filter(p => {
      if (state.productTeam && prodCanon(p.team) !== state.productTeam) return false;
      if (!q) return true;
      const hay = [p.title, p.team, prodCanon(p.team), p.sku, p.rack_name, (p.categories || []).join(' ')]
        .join(' ').toLowerCase();
      return hay.indexOf(q) > -1;
    });
  }

  function renderProductsPane() {
    const listEl = document.getElementById('pjaProductsList');
    if (!listEl) return;
    ensureProductSearchUI();
    renderProductTeamPicker();
    const visible = filteredProducts();
    const countEl = document.getElementById('pjAdminProductCount');
    if (countEl) countEl.textContent = visible.length + ' of ' + state.products.length + ' jerseys'
      + (state.productTeam ? ' · ' + ((window.__pjTeamDisplay || {})[state.productTeam] || state.productTeam) : '')
      + (state.productSearch.trim() ? ' · "' + state.productSearch.trim() + '"' : '');

    if (!state.products.length) {
      listEl.innerHTML = `<div class="pja-empty"><div class="pja-empty-title">No Jerseys Added Yet</div><div class="pja-empty-sub">Add a jersey above to publish it to your store.</div></div>`;
      return;
    }
    if (!visible.length) {
      listEl.innerHTML = `<div class="pja-empty"><div class="pja-empty-title">No Jerseys Match</div><div class="pja-empty-sub">Try clearing the search text or team filter.</div></div>`;
      return;
    }

    listEl.innerHTML = `<div class="pja-prod-list">${visible.map(p => {
      const isVisible = p.active !== false;
      return `
        <div class="pja-prod-row ${isVisible ? '' : 'is-hidden'}" data-prod-id="${esc(p.id)}">
          <div style="display:flex;align-items:center;gap:12px;flex:1;min-width:200px;">
            <img src="${esc(p.img_front_url)}" alt="${esc(p.title)}" loading="lazy" class="pja-item-photo" style="width:52px;height:62px;" />
            <div style="flex:1;min-width:0;">
              <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;">
                <strong style="font-size:15px;color:#000000;">${esc(p.title)}</strong>
                <span class="pja-status ${isVisible ? 'pja-status-Visible' : 'pja-status-Hidden'}">${isVisible ? 'Visible' : 'Hidden'}</span>
              </div>
              <div class="pja-subtext">${esc(p.rack_name || 'Drop')} · Master Half ${formatINR(p.fan_price || 899)} · Master Full ${formatINR(p.player_price || 999)}${p.categories && p.categories.length ? ' · ' + p.categories.join(', ') : ''}</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:12px;">
            <label class="pja-ios-switch" aria-label="Show or hide ${esc(p.title)}">
              <input type="checkbox" ${isVisible ? 'checked' : ''} data-toggle-prod="${esc(p.id)}" />
              <span class="pja-ios-track"></span>
            </label>
            <button type="button" class="pja-btn sm danger" data-del-prod="${esc(p.id)}" data-del-title="${esc(p.title)}">Delete</button>
          </div>
        </div>
      `;
    }).join('')}</div>`;

    listEl.querySelectorAll('[data-toggle-prod]').forEach(chk => {
      chk.addEventListener('change', async () => {
        const pid = chk.dataset.toggleProd;
        const nextActive = chk.checked;
        const prod = state.products.find(x => String(x.id) === String(pid));
        if (prod) prod.active = nextActive;

        if (!state.mockMode && getAuth().supabase) {
          const { error } = await getAuth().supabase.from('products').update({ active: nextActive }).eq('id', pid);
          if (error) {
            if (prod) prod.active = !nextActive;
            toast(getBridge().friendlyError ? getBridge().friendlyError(error, 'Could not update visibility.') : 'Could not update visibility.');
            renderProductsPane();
            return;
          }
          if (getBridge().refreshStorefrontDrops) await getBridge().refreshStorefrontDrops();
        }
        toast(nextActive ? 'Jersey is now visible' : 'Jersey hidden from store');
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
            toast(getBridge().friendlyError ? getBridge().friendlyError(error, 'Could not delete jersey.') : 'Could not delete jersey.');
            return;
          }
          if (getBridge().refreshStorefrontDrops) await getBridge().refreshStorefrontDrops();
        }
        state.products = state.products.filter(x => String(x.id) !== String(pid));
        toast(`Deleted ${title}`);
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
    if (title) title.textContent = `Ship ${order.id} · ${order.customerName}`;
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
      mailBtn.href = order.customerEmail
        ? `mailto:${encodeURIComponent(order.customerEmail)}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(msg)}`
        : `mailto:?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(msg)}`;
      mailBtn.style.display = 'inline-flex';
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
    const [ordersRes, profilesRes, productsRes] = await Promise.all([
      sb.from('orders').select('*').order('created_at', { ascending: false }),
      sb.from('profiles').select('*').order('created_at', { ascending: false }),
      sb.from('products').select('*').order('created_at', { ascending: false })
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
    state.products = productsRes.error ? [] : (productsRes.data || []);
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
        fan_price: 999, player_price: 1499, img_front_url: '/images/rail__real-madrid-26-27-home__front.webp',
        active: true
      },
      {
        id: 'prod-2', title: 'Barcelona Home 25/26', team: 'Barcelona', rack_name: 'La Liga',
        fan_price: 999, player_price: 1499, img_front_url: '/images/rail__barcelona__front.webp',
        active: false
      }
    ];

    state.clients = buildClientsList(state.profiles, state.orders);

    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    setTxt('pjAdminAvatar', 'AB');
    setTxt('pjAdminName', 'Abhijeet');
    setTxt('pjAdminEmail', 'owner@pereirajerseys.in');

    const modal = document.getElementById('pjAdminModal');
    if (modal) modal.classList.add('open');
    document.body.classList.add('pj-modal-open');
    setTab(initialTab || 'clients');
  }

  // ---------- EVENT WIRING ----------
  function bindEvents() {
    document.querySelectorAll('[data-pja-tab]').forEach(btn => {
      btn.addEventListener('click', () => setTab(btn.dataset.pjaTab));
    });

    document.getElementById('pjaAlertBtn')?.addEventListener('click', () => setTab('action'));

    document.getElementById('pjaRefreshBtn')?.addEventListener('click', () => {
      if (state.mockMode) { renderActivePane(); toast('Refreshed'); }
      else render();
    });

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

    document.getElementById('pjaCopyPackingBtn')?.addEventListener('click', () => {
      const pending = state.orders.filter(o => o.status === 'Paid' || o.status === 'Confirmed');
      const lines = ['PEREIRA JERSEYS — PACKING LIST (' + formatDate(new Date().toISOString()) + ')'];
      pending.forEach(o => {
        (o.items || []).forEach(i => {
          lines.push(`[ ] ${i.team} · Size ${i.size} · ${i.verLabel || 'Fan'} x${i.qty || 1}${i.printLabel ? ' · Print: ' + i.printLabel : ''} — ${o.id} (${o.customerName}, ${o.destination})`);
        });
      });
      if (navigator.clipboard) navigator.clipboard.writeText(lines.join('\n')).catch(() => {});
      toast('Packing list copied');
    });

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

    document.getElementById('pjaNotifyCloseBtn')?.addEventListener('click', () => {
      document.getElementById('pjaNotifySheet')?.classList.remove('open');
    });
    document.getElementById('pjaNotifyCopyBtn')?.addEventListener('click', () => {
      const txt = document.getElementById('pjaNotifyPreview')?.textContent || '';
      if (navigator.clipboard && txt) navigator.clipboard.writeText(txt).catch(() => {});
      toast('Message copied');
    });

    // Minimal Add Jersey form (unlimited stock — no stock fields)
    document.getElementById('pjAdminAddJerseyForm')?.addEventListener('submit', async e => {
      e.preventDefault();
      const auth = getAuth();
      const bridge = getBridge();
      const title = (document.getElementById('pjCatTitle')?.value || '').trim();
      const team = (document.getElementById('pjCatTeam')?.value || '').trim();
      const leagueVal = (document.getElementById('pjCatLeague')?.value || 'la-liga|La Liga').split('|');
      const fanPrice = Number(document.getElementById('pjCatPrice')?.value || 899);
      const frontFile = document.getElementById('pjCatImgFront')?.files?.[0];
      const detailFile = document.getElementById('pjCatImgDetail')?.files?.[0];
      const msgEl = document.getElementById('pjCatMsg');
      const setMsg = (txt, ok) => {
        if (!msgEl) return;
        msgEl.textContent = txt;
        msgEl.style.color = ok ? '#1B7F37' : '#FF3B30';
      };

      const categories = Array.from(document.querySelectorAll('input[name="pjCatCategory"]:checked')).map(x => x.value);
      const placement = document.querySelector('input[name="pjCatPlacement"]:checked')?.value || 'none';
      if (!categories.length) {
        setMsg('Tick at least one category.', false);
        return;
      }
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
          const previewFiles = Array.from(document.getElementById('pjCatPreviewImgs')?.files || []);
          const previewUrls = [];
          for (let i = 0; i < previewFiles.length; i++) previewUrls.push(await bridge.uploadProductImage(previewFiles[i], `${slug}-preview-${i+1}`));
          const { error } = await auth.supabase.from('products').insert({
            sku: slug,
            title,
            team,
            rack_id: leagueVal[0],
            rack_name: leagueVal[1],
            kit_label: 'New Drop',
            fan_price: fanPrice,
            player_price: fanPrice + 100,
            categories,
            placement: placement === 'none' ? null : placement,
            img_front_url: imgFrontUrl,
            img_back_url: imgBackUrl,
            preview_images: previewUrls,
            active: true
          });
          if (error) throw error;
          if (bridge.refreshStorefrontDrops) await bridge.refreshStorefrontDrops();
          await render();
        } else {
          state.products.unshift({
            id: 'prod-' + Date.now(),
            title,
            team,
            rack_name: leagueVal[1],
            fan_price: fanPrice,
            player_price: fanPrice + 100,
            categories,
            img_front_url: '/images/rail__real-madrid-26-27-home__front.webp',
            active: true
          });
          renderProductsPane();
        }
        e.target.reset();
        setMsg(`Added "${title}"`, true);
        toast(`Added ${title}`);
      } catch (err) {
        setMsg(bridge.friendlyError ? bridge.friendlyError(err, 'Could not add jersey.') : 'Could not add jersey.', false);
      } finally {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Add Jersey'; }
      }
    });
  }

  bindEvents();

  window.PereiraAdmin = {
    render,
    setTab,
    openWithMockData,
    _state: state,
    _filteredProducts: filteredProducts
  };
})();
