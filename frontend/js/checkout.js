// =========================================================================
// PEREIRA JERSEYS — BAG PERSISTENCE & SERVER-VERIFIED RAZORPAY CHECKOUT
// - Zero fake card / CVV / UPI-ID inputs on our page.
// - Bag persists in localStorage across Google OAuth redirects.
// - Authoritative pricing, promos & order creation happen in Worker API.
// =========================================================================
(function initPereiraCheckout() {
  const app = window.PereiraApp;
  if (!app) return;

  const {
    state,
    JERSEY_TEXTURES,
    EXTRA_PREVIEWS,
    formatINR,
    saveBagToStorage,
    pushOverlayHistory
  } = app;

  const bagModal = document.getElementById('bagModal');
  const bagItemsList = document.getElementById('bagItemsList');
  const bagFooter = document.getElementById('bagFooter');
  const bagTotalText = document.getElementById('bagTotalText');
  const bagConfirmMsg = document.getElementById('bagConfirmMsg');
  const bagCountBadge = app.getBagCountBadge();

  const coViewBag = document.getElementById('coViewBag');
  const coViewCheckout = document.getElementById('coViewCheckout');
  const coViewSuccess = document.getElementById('coViewSuccess');
  const coBagCountPill = document.getElementById('coBagCountPill');
  const coShipStrip = document.getElementById('coShipStrip');
  const coShipText = document.getElementById('coShipText');
  const coShipFill = document.getElementById('coShipFill');
  const coSummaryItems = document.getElementById('coSummaryItems');

  let checkoutStep = 'bag';
  let appliedPromo = null;

  function slugify(text) {
    return String(text || '')
      .toLowerCase()
      .trim()
      .replace(/\//g, '-')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  // Client-side estimate only — server Worker recomputes all prices & promos authoritatively
  function getEstimatedTotals() {
    const totalQty = state.bag.reduce((s, it) => s + (it.qty || 1), 0);
    const subtotal = state.bag.reduce((s, it) => s + Number(it.price || 999) * (it.qty || 1), 0);
    let discount = 0;
    if (appliedPromo === 'PEREIRA10') discount = Math.round(subtotal * 0.10);
    else if (appliedPromo === 'FIRST100') discount = Math.min(100, subtotal);
    const afterDiscount = Math.max(0, subtotal - discount);
    const freeShipping = afterDiscount >= 1499;
    const shippingFee = freeShipping ? 0 : 99;
    const grandTotal = afterDiscount + shippingFee;
    return { totalQty, subtotal, discount, afterDiscount, freeShipping, shippingFee, grandTotal };
  }

  function setCheckoutView(step) {
    checkoutStep = step;
    coViewBag?.classList.toggle('active', step === 'bag');
    coViewCheckout?.classList.toggle('active', step === 'checkout');
    coViewSuccess?.classList.toggle('active', step === 'success');
    bagModal?.classList.toggle('checkout-mode', step === 'checkout' || step === 'success');
  }

  function getThumbMarkup(item) {
    if (item.thumbUrl) {
      return `<img src="${esc(item.thumbUrl)}" alt="${esc(item.team)}" loading="lazy" />`;
    }
    const key = item.textureKey || '';
    if (key && EXTRA_PREVIEWS[key] && EXTRA_PREVIEWS[key][0]) {
      return `<img src="${esc(EXTRA_PREVIEWS[key][0])}" alt="${esc(item.team)}" loading="lazy" />`;
    }
    const srcUrl = key && JERSEY_TEXTURES[key];
    if (srcUrl) {
      return `<div class="jersey-cutout-wrap"><img class="jersey-cutout-img" src="${esc(srcUrl)}" alt="${esc(item.team)}" loading="lazy" /></div>`;
    }
    return `<span class="co-thumb-fallback" style="background:${esc(item.color || '#0B1E2C')}"></span>`;
  }

  function renderBagModal() {
    saveBagToStorage();
    const bagSubtotalText = document.getElementById('bagSubtotalText');
    const bagShippingText = document.getElementById('bagShippingText');
    const confirmBtn = document.getElementById('confirmOrderBtn');
    const totals = getEstimatedTotals();

    if (bagCountBadge) bagCountBadge.textContent = String(totals.totalQty);
    if (coBagCountPill) coBagCountPill.textContent = String(totals.totalQty);
    if (!bagItemsList) return;

    bagItemsList.innerHTML = '';
    if (state.bag.length === 0) {
      if (coShipStrip) coShipStrip.style.display = 'none';
      if (bagFooter) bagFooter.style.display = 'none';
      bagItemsList.innerHTML = `
        <div class="co-empty">
          <div class="co-empty-icon">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
          </div>
          <h4>Your bag is empty</h4>
          <p>Pick a club or national team jersey from the rail to add it to your bag.</p>
          <button type="button" class="co-primary-btn" id="coEmptyExploreBtn">Browse the Rail</button>
        </div>
      `;
      document.getElementById('coEmptyExploreBtn')?.addEventListener('click', () => bagModal?.classList.remove('open'));
      if (checkoutStep === 'checkout') setCheckoutView('bag');
      return;
    }

    if (coShipStrip && coShipText && coShipFill) {
      coShipStrip.style.display = 'block';
      const pct = Math.min(100, Math.round((totals.subtotal / 1499) * 100));
      coShipFill.style.width = pct + '%';
      coShipFill.classList.toggle('unlocked', totals.freeShipping);
      coShipText.classList.toggle('unlocked', totals.freeShipping);
      coShipText.innerHTML = totals.freeShipping
        ? '<span>✓ FREE Pan-India Express Delivery unlocked</span><span>100%</span>'
        : `<span>Add <strong>${formatINR(1499 - totals.subtotal)}</strong> more for FREE express delivery</span><span>${pct}%</span>`;
    }

    state.bag.forEach((item, idx) => {
      const qty = item.qty || 1;
      const card = document.createElement('div');
      card.className = 'co-item-card';
      card.innerHTML = `
        <div class="co-thumb">${getThumbMarkup(item)}</div>
        <div class="co-item-info">
          <div class="co-item-top">
            <div>
              <div class="co-item-name">${esc(item.team)}</div>
              <div class="co-item-sub">${esc(item.kitLabel || item.kit || '')}</div>
            </div>
            <button type="button" class="co-trash-btn" data-remove-idx="${idx}" aria-label="Remove item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
          <div class="co-item-pills">
            <span class="co-pill">${esc(item.verLabel || 'Fan Version')}</span>
            <span class="co-pill">Size ${esc(item.size)}</span>
            ${item.printLabel ? `<span class="co-pill">Print: ${esc(item.printLabel)}</span>` : ''}
            ${(item.badges && item.badges.length) ? item.badges.map(b => `<span class="co-pill">${esc(b)}</span>`).join('') : ''}
          </div>
          <div class="co-item-bottom">
            <div class="co-qty">
              <button type="button" data-qty-idx="${idx}" data-qty-delta="-1" aria-label="Decrease quantity">&minus;</button>
              <span>${qty}</span>
              <button type="button" data-qty-idx="${idx}" data-qty-delta="1" aria-label="Increase quantity">+</button>
            </div>
            <div class="co-item-price">${formatINR(item.price * qty)}</div>
          </div>
        </div>
      `;
      bagItemsList.appendChild(card);
    });

    bagItemsList.querySelectorAll('[data-remove-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.bag.splice(Number(btn.dataset.removeIdx), 1);
        renderBagModal();
      });
    });

    bagItemsList.querySelectorAll('[data-qty-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.qtyIdx);
        const delta = Number(btn.dataset.qtyDelta);
        const item = state.bag[idx];
        if (!item) return;
        const nextQty = (item.qty || 1) + delta;
        if (nextQty <= 0) state.bag.splice(idx, 1);
        else item.qty = Math.min(10, nextQty);
        renderBagModal();
      });
    });

    if (bagSubtotalText) bagSubtotalText.textContent = formatINR(totals.subtotal);
    if (bagShippingText) bagShippingText.textContent = totals.freeShipping ? 'FREE' : formatINR(totals.shippingFee);
    if (bagTotalText) bagTotalText.textContent = formatINR(totals.subtotal + totals.shippingFee);
    if (bagFooter) bagFooter.style.display = 'block';

    if (coSummaryItems) {
      coSummaryItems.innerHTML = '';
      state.bag.forEach(item => {
        const qty = item.qty || 1;
        const row = document.createElement('div');
        row.className = 'co-sum-item';
        row.innerHTML = `
          <div class="co-sum-thumb">
            ${getThumbMarkup(item)}
            <span class="co-sum-qty-badge">${qty}</span>
          </div>
          <div style="min-width:0;">
            <div class="co-item-name" style="font-size:13.5px;">${esc(item.team)}</div>
            <div class="co-item-sub">${esc(item.verLabel || 'Fan Version')} · Size ${esc(item.size)}${item.kitLabel ? ' · ' + esc(item.kitLabel) : ''}${item.printLabel ? ' · Print: ' + esc(item.printLabel) : ''}${(item.badges && item.badges.length) ? ' · ' + esc(item.badges.join(', ')) : ''}</div>
          </div>
          <div class="co-item-price" style="font-size:13.5px;">${formatINR(item.price * qty)}</div>
        `;
        coSummaryItems.appendChild(row);
      });
    }

    const coSumSubtotal = document.getElementById('coSumSubtotal');
    const coDiscountRow = document.getElementById('coDiscountRow');
    const coSumDiscount = document.getElementById('coSumDiscount');
    const coSumShipping = document.getElementById('coSumShipping');
    const coSumTotal = document.getElementById('coSumTotal');
    if (coSumSubtotal) coSumSubtotal.textContent = formatINR(totals.subtotal);
    if (coDiscountRow && coSumDiscount) {
      coDiscountRow.style.display = totals.discount > 0 ? 'flex' : 'none';
      coSumDiscount.textContent = '-' + formatINR(totals.discount);
    }
    if (coSumShipping) coSumShipping.textContent = totals.freeShipping ? 'FREE' : formatINR(totals.shippingFee);
    if (coSumTotal) coSumTotal.textContent = formatINR(totals.grandTotal);
    if (confirmBtn) {
      confirmBtn.textContent = `Pay ${formatINR(totals.grandTotal)} via Razorpay`;
    }
  }

  document.getElementById('coPromoApplyBtn')?.addEventListener('click', () => {
    const code = (document.getElementById('coPromoInput')?.value || '').trim().toUpperCase();
    const msgEl = document.getElementById('coPromoMsg');
    if (code === 'PEREIRA10' || code === 'FIRST100') {
      appliedPromo = code;
      if (msgEl) {
        msgEl.className = 'co-promo-msg ok';
        msgEl.textContent = code === 'PEREIRA10'
          ? '✓ PEREIRA10 queued (10% off — verified by server at checkout)'
          : '✓ FIRST100 queued (₹100 off — verified by server at checkout)';
      }
      renderBagModal();
    } else {
      appliedPromo = null;
      if (msgEl) {
        msgEl.className = 'co-promo-msg err';
        msgEl.textContent = 'Invalid promo code. Try PEREIRA10 or FIRST100.';
      }
      renderBagModal();
    }
  });

  document.getElementById('proceedCheckoutBtn')?.addEventListener('click', () => {
    renderBagModal();
    setCheckoutView('checkout');
  });

  document.getElementById('coBackToBagBtn')?.addEventListener('click', () => {
    setCheckoutView('bag');
  });

  document.getElementById('openBagBtn')?.addEventListener('click', () => {
    setCheckoutView('bag');
    renderBagModal();
    bagModal?.classList.add('open');
    pushOverlayHistory('bag');
  });

  function showCheckoutMessage(text, isError = true) {
    if (!bagConfirmMsg) return;
    bagConfirmMsg.className = 'co-promo-msg ' + (isError ? 'err' : 'ok');
    bagConfirmMsg.textContent = text;
  }

  function renderSuccessReceipt(orderData, itemsSnapshot, destLine) {
    const idEl = document.getElementById('coSuccessOrderId');
    const subEl = document.getElementById('coSuccessSub');
    if (idEl) idEl.textContent = orderData.orderRef;
    if (subEl) {
      subEl.textContent = `Thanks, ${orderData.customerName}! Payment received by Razorpay and verifying with our server. Order confirmation will arrive by email shortly.`;
    }
    const receiptBox = document.getElementById('coReceiptBox');
    if (receiptBox) {
      const itemsHtml = itemsSnapshot.map(it => `
        <div class="co-sum-item">
          <div class="co-sum-thumb">${getThumbMarkup(it)}<span class="co-sum-qty-badge">${it.qty || 1}</span></div>
          <div style="min-width:0;">
            <div class="co-item-name" style="font-size:13px;">${esc(it.team)}</div>
            <div class="co-item-sub">${esc(it.verLabel || 'Fan Version')} · Size ${esc(it.size)}${it.kitLabel ? ' · ' + esc(it.kitLabel) : ''}${it.printLabel ? ' · Print: ' + esc(it.printLabel) : ''}${(it.badges && it.badges.length) ? ' · ' + esc(it.badges.join(', ')) : ''}</div>
          </div>
          <div class="co-item-price" style="font-size:13px;">${formatINR(it.price * (it.qty || 1))}</div>
        </div>
      `).join('');
      receiptBox.innerHTML = `
        ${itemsHtml}
        <div style="border-top:1px solid #E5E7EB; padding-top:10px; font-size:12.5px; color:#4B5563; display:flex; flex-direction:column; gap:5px;">
          <div style="display:flex; justify-content:space-between;"><span>Deliver to</span><strong style="color:#0B1E2C; text-align:right; max-width:65%;">${esc(destLine)}</strong></div>
          <div style="display:flex; justify-content:space-between;"><span>Payment</span><strong style="color:#0B1E2C;">Razorpay Hosted Checkout</strong></div>
          ${orderData.discount > 0 ? `<div style="display:flex; justify-content:space-between;"><span>Promo Discount</span><strong style="color:#15803D;">-${formatINR(orderData.discount)}</strong></div>` : ''}
          <div style="display:flex; justify-content:space-between;"><span>Pan-India Shipping</span><strong style="color:#0B1E2C;">${orderData.shipping === 0 ? 'FREE' : formatINR(orderData.shipping)}</strong></div>
          <div style="display:flex; justify-content:space-between; font-size:14.5px; margin-top:4px;"><span>Server-Verified Total</span><strong style="color:#0B1E2C;">${formatINR(orderData.total)}</strong></div>
        </div>
      `;
    }
  }

  document.getElementById('confirmOrderBtn')?.addEventListener('click', async () => {
    const confirmBtn = document.getElementById('confirmOrderBtn');
    const name = (document.getElementById('coNameInput')?.value || '').trim();
    const phone = (document.getElementById('phoneInput')?.value || '').trim();
    const addr = (document.getElementById('coAddressInput')?.value || '').trim();
    const city = (document.getElementById('coCityInput')?.value || '').trim();
    const country = 'India';
    const stateName = (document.getElementById('coStateSelect')?.value || '').trim();
    const pin = (document.getElementById('pincodeInput')?.value || '').trim();

    if (!state.bag.length) { showCheckoutMessage('Your bag is empty.'); return; }
    if (!name || !phone || !addr || !city || !stateName || !pin) {
      showCheckoutMessage('Please fill your full name, mobile number, address, city, state, and 6-digit Indian pincode.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      showCheckoutMessage('Please enter a valid 10-digit Indian mobile / WhatsApp number.');
      return;
    }
    if (!/^[1-9][0-9]{5}$/.test(pin)) {
      showCheckoutMessage('Online checkout ships across India only. Please enter a valid 6-digit Indian pincode (e.g. 411001).');
      return;
    }

    const session = window.PereiraAuth?.getSession?.();
    const accessToken = await window.PereiraAuth?.getAccessToken?.();
    if (!session || !accessToken) {
      saveBagToStorage();
      showCheckoutMessage('Please sign in first so your order is linked to your account. Your bag is saved.');
      window.PereiraAuth?.openLogin?.();
      return;
    }

    if (typeof window.Razorpay === 'undefined') {
      try {
        await new Promise(function (resolve, reject) {
          var sc = document.createElement('script');
          sc.src = 'https://checkout.razorpay.com/v1/checkout.js';
          sc.onload = resolve; sc.onerror = reject;
          document.body.appendChild(sc);
        });
      } catch (e) {
        showCheckoutMessage('Razorpay checkout script is blocked. Please disable ad-blockers and retry.');
        return;
      }
    }

    const itemsPayload = state.bag.map(it => ({
      sku: slugify(it.team),
      productId: it.productId || null,
      team: it.team,
      kitLabel: it.kitLabel || it.kit || '',
      version: /player/i.test(it.verLabel || '') ? 'player' : 'fan',
      verLabel: it.verLabel || 'Fan Version',
      size: it.size,
      qty: Number(it.qty || 1),
      printLabel: it.printLabel || '',
      badges: Array.isArray(it.badges) ? it.badges : []
    }));

    const originalBtnText = confirmBtn.textContent;
    confirmBtn.disabled = true;
    confirmBtn.textContent = 'Creating verified order...';
    showCheckoutMessage('Verifying prices and creating secure order...', false);

    try {
      // 1. Server-side order creation & authoritative price/promo calculation
      const orderRes = await fetch('/api/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          customerName: name,
          phone,
          address: addr,
          city,
          state: stateName,
          pincode: pin,
          country,
          promoCode: appliedPromo || '',
          items: itemsPayload
        })
      });
      const orderJson = await orderRes.json().catch(() => ({}));
      if (!orderRes.ok) {
        throw new Error(orderJson.error || 'Could not create order on server.');
      }

      // Also persist delivery details to customer profile in background
      window.PereiraAuth?.saveProfileAddress?.({
        full_name: name, phone, address: addr, city, state: stateName, pincode: pin, country
      });

      // 2. Create Razorpay payment order on Worker
      confirmBtn.textContent = 'Opening Razorpay...';
      const payRes = await fetch('/api/create-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({ orderId: orderJson.orderId })
      });
      const payJson = await payRes.json().catch(() => ({}));
      if (!payRes.ok) {
        throw new Error(payJson.error || 'Could not initialize Razorpay checkout.');
      }

      const itemsSnapshot = state.bag.map(x => ({ ...x }));
      const destLine = [addr, city, stateName, pin, country].filter(Boolean).join(', ');

      // 3. Launch Razorpay Hosted Checkout Popup
      const rzp = new window.Razorpay({
        key: payJson.keyId,
        amount: payJson.amountPaise,
        currency: payJson.currency || 'INR',
        name: 'Pereira Jerseys',
        description: `Order ${orderJson.orderRef}`,
        order_id: payJson.razorpayOrderId,
        prefill: {
          name,
          email: session.email || '',
          contact: phone
        },
        notes: {
          order_ref: orderJson.orderRef,
          order_id: String(orderJson.orderId)
        },
        theme: { color: '#0B1E2C' },
        handler: function () {
          // Order status becomes "Paid" ONLY after Razorpay server webhook verifies signature
          renderSuccessReceipt(
            {
              orderRef: orderJson.orderRef,
              customerName: name,
              discount: orderJson.discount,
              shipping: orderJson.shipping,
              total: orderJson.total
            },
            itemsSnapshot,
            destLine
          );
          state.bag = [];
          appliedPromo = null;
          saveBagToStorage();
          if (bagCountBadge) bagCountBadge.textContent = '0';
          confirmBtn.disabled = false;
          setCheckoutView('success');
        },
        modal: {
          ondismiss: function () {
            confirmBtn.disabled = false;
            confirmBtn.textContent = originalBtnText;
            showCheckoutMessage(`Payment cancelled. Order ${orderJson.orderRef} remains "Awaiting payment" — you can retry anytime.`);
          }
        }
      });

      rzp.on('payment.failed', function (resp) {
        confirmBtn.disabled = false;
        confirmBtn.textContent = originalBtnText;
        showCheckoutMessage(resp?.error?.description || 'Payment failed in Razorpay. Please try again.');
      });

      rzp.open();
    } catch (err) {
      console.error(err);
      showCheckoutMessage(err?.message || 'Checkout failed. Please check your connection and try again.');
      confirmBtn.disabled = false;
      confirmBtn.textContent = originalBtnText;
    }
  });

  document.getElementById('coContinueBtn')?.addEventListener('click', () => {
    bagModal?.classList.remove('open');
    setCheckoutView('bag');
  });

  window.PereiraCheckout = {
    renderBagModal,
    setCheckoutView,
    getEstimatedTotals
  };

  // Render restored bag count on load
  renderBagModal();
})();
