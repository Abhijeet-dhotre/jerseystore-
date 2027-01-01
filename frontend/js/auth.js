// =========================================================================
// PEREIRA JERSEYS — SUPABASE AUTH, RECOVERY, VERIFICATION & ADMIN CONSOLE
// - Publishable key is frontend-safe; RLS protects all tables.
// - Never put service_role keys, database passwords, or Razorpay secrets here.
// - Admin Catalog & Drops persisted in Supabase `products` table + Storage.
// =========================================================================
(function initPereiraAuthSystem() {
  const SUPABASE_URL = 'https://ksypbhjverrgpqcykila.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_kBIwPViFSVC-QfB4MHNagw_FJLlxR29';
  const PRODUCT_BUCKET = 'product-images';

  const sb = window.supabase?.createClient
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
    : null;

  let currentUser = null;
  let currentProfile = null;
  let currentIsAdmin = false;
  let authReadyResolve;
  const authReady = new Promise(resolve => { authReadyResolve = resolve; });

  // Clean up deprecated local-only auth/catalog keys from older versions
  try {
    localStorage.removeItem('pereira_jerseys_v1_users');
    localStorage.removeItem('pereira_jerseys_v1_session');
    localStorage.removeItem('pereira_jerseys_v1_orders');
    localStorage.removeItem('pereira_jerseys_v1_custom_drops');
  } catch (_) {}

  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function getInitials(name) {
    const parts = String(name || 'PJ').trim().split(/\s+/);
    return ((parts[0]?.[0] || '') + (parts[1]?.[0] || parts[0]?.[1] || '')).toUpperCase() || 'PJ';
  }

  function showToast(msg) {
    const t = document.getElementById('avvToast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(window.__pjToastTimer);
    window.__pjToastTimer = setTimeout(() => t.classList.remove('show'), 2800);
  }

  function setMsg(id, text, ok) {
    const el = document.getElementById(id);
    if (!el) return;
    el.className = 'pj-msg ' + (ok ? 'ok' : 'err');
    el.textContent = text || '';
  }

  function friendlyError(error, fallback) {
    const raw = String(error?.message || error || '').trim();
    if (/invalid login credentials/i.test(raw)) return 'Incorrect email or password.';
    if (/already registered|already exists/i.test(raw)) return 'An account with this email already exists. Please sign in.';
    if (/password/i.test(raw) && /6|least|short/i.test(raw)) return 'Password must be at least 6 characters.';
    if (/email not confirmed/i.test(raw)) return 'Please confirm your email first (or tap "Resend verification email"), then sign in.';
    if (/failed to fetch|network/i.test(raw)) return 'Network problem. Please check internet and try again.';
    return raw || fallback || 'Something went wrong. Please try again.';
  }

  function getSession() {
    if (!currentUser) return null;
    const meta = currentUser.user_metadata || {};
    return {
      userId: currentUser.id,
      name: currentProfile?.full_name || meta.full_name || currentUser.email?.split('@')[0] || 'Customer',
      email: currentUser.email || '',
      phone: currentProfile?.phone || meta.phone || '',
      role: currentIsAdmin ? 'admin' : 'client',
      address: currentProfile?.address || '',
      city: currentProfile?.city || '',
      state: currentProfile?.state || '',
      pincode: currentProfile?.pincode || '',
      country: 'India'
    };
  }

  async function getAccessToken() {
    if (!sb) return null;
    const { data } = await sb.auth.getSession();
    return data?.session?.access_token || null;
  }

  function requireRole(role) {
    const s = getSession();
    return Boolean(s && s.role === role);
  }

  const authModal = document.getElementById('pjAuthModal');
  const clientModal = document.getElementById('pjClientModal');
  const adminModal = document.getElementById('pjAdminModal');
  const recoveryModal = document.getElementById('pjRecoveryModal');
  const openAuthBtn = document.getElementById('openAuthBtn');
  const authHeaderIcon = document.getElementById('authHeaderIcon');
  const authHeaderAvatar = document.getElementById('authHeaderAvatar');
  const authHeaderLabel = document.getElementById('authHeaderLabel');
  const mmUnifiedAuthBtn = document.getElementById('mmUnifiedAuthBtn');
  const mmLoginLabel = document.getElementById('mmLoginLabel');

  function closeAllAuthModals() {
    authModal?.classList.remove('open');
    clientModal?.classList.remove('open');
    adminModal?.classList.remove('open');
    recoveryModal?.classList.remove('open');
  }

  function syncAuthUI() {
    const s = getSession();
    if (!openAuthBtn) return;
    if (!s) {
      openAuthBtn.classList.remove('is-signed-in', 'is-admin');
      if (authHeaderIcon) authHeaderIcon.style.display = '';
      if (authHeaderAvatar) authHeaderAvatar.style.display = 'none';
      if (authHeaderLabel) authHeaderLabel.style.display = 'none';
      if (mmLoginLabel) mmLoginLabel.textContent = 'Log in / Sign up';
    } else {
      openAuthBtn.classList.add('is-signed-in');
      openAuthBtn.classList.toggle('is-admin', s.role === 'admin');
      if (authHeaderIcon) authHeaderIcon.style.display = 'none';
      if (authHeaderAvatar) {
        authHeaderAvatar.style.display = 'inline-flex';
        authHeaderAvatar.textContent = getInitials(s.name);
      }
      if (authHeaderLabel) {
        authHeaderLabel.style.display = 'inline';
        authHeaderLabel.textContent = s.role === 'admin' ? 'Admin' : s.name.split(' ')[0];
      }
      if (mmLoginLabel) {
        mmLoginLabel.textContent = s.role === 'admin'
          ? `Admin Console · ${s.name.split(' ')[0]}`
          : `My Account · ${s.name.split(' ')[0]}`;
      }
    }
  }

  function prefillCheckoutFromSession() {
    const s = getSession();
    if (!s) return;
    const setIfEmpty = (id, val) => {
      const el = document.getElementById(id);
      if (el && val && !String(el.value || '').trim()) el.value = val;
    };
    setIfEmpty('coNameInput', s.name);
    setIfEmpty('phoneInput', s.phone);
    setIfEmpty('coAddressInput', s.address);
    setIfEmpty('coCityInput', s.city);
    setIfEmpty('coStateSelect', s.state);
    setIfEmpty('pincodeInput', s.pincode);
  }

  async function saveProfileAddress(profilePayload) {
    const s = getSession();
    if (!s || !sb) return;
    try {
      const { data, error } = await sb.from('profiles')
        .update(profilePayload)
        .eq('id', s.userId)
        .select('*')
        .maybeSingle();
      if (!error && data) {
        currentProfile = data;
        syncAuthUI();
      }
    } catch (_) {}
  }

  async function openRoleDestination() {
    await authReady;
    const s = getSession();
    closeAllAuthModals();
    if (!s) {
      authModal?.classList.add('open');
    } else if (s.role === 'admin') {
      adminModal?.classList.add('open');
      renderAdminDashboard();
    } else {
      clientModal?.classList.add('open');
      renderClientAccount();
    }
  }

  function openLogin(email) {
    closeAllAuthModals();
    switchAuthMode('login');
    if (email) {
      const eEl = document.getElementById('pjLoginEmail');
      if (eEl) eEl.value = email;
    }
    authModal?.classList.add('open');
  }

  function openRecoveryModal() {
    closeAllAuthModals();
    setMsg('pjRecoveryMsg', '', true);
    recoveryModal?.classList.add('open');
  }

  openAuthBtn?.addEventListener('click', openRoleDestination);
  mmUnifiedAuthBtn?.addEventListener('click', () => {
    document.getElementById('mobileMenuModal')?.classList.remove('open');
    openRoleDestination();
  });
  document.getElementById('pjAuthCloseBtn')?.addEventListener('click', closeAllAuthModals);
  document.getElementById('pjClientCloseBtn')?.addEventListener('click', closeAllAuthModals);
  document.getElementById('pjAdminCloseBtn')?.addEventListener('click', closeAllAuthModals);
  document.getElementById('pjRecoveryCloseBtn')?.addEventListener('click', closeAllAuthModals);
  [authModal, clientModal, adminModal, recoveryModal].forEach(m => {
    m?.addEventListener('click', (e) => { if (e.target === m) closeAllAuthModals(); });
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && (
      authModal?.classList.contains('open') ||
      clientModal?.classList.contains('open') ||
      adminModal?.classList.contains('open') ||
      recoveryModal?.classList.contains('open')
    )) {
      closeAllAuthModals();
    }
  });

  const tabLogin = document.getElementById('pjTabLogin');
  const tabReg = document.getElementById('pjTabRegister');
  const loginForm = document.getElementById('pjLoginForm');
  const regForm = document.getElementById('pjRegisterForm');
  const authHeading = document.getElementById('pjAuthHeading');

  function switchAuthMode(mode) {
    const isLogin = mode === 'login';
    tabLogin?.classList.toggle('active', isLogin);
    tabReg?.classList.toggle('active', !isLogin);
    if (loginForm) loginForm.style.display = isLogin ? '' : 'none';
    if (regForm) regForm.style.display = isLogin ? 'none' : '';
    if (authHeading) authHeading.textContent = isLogin ? 'Welcome back' : 'Create your account';
    setMsg('pjLoginMsg', '', true);
    setMsg('pjRegMsg', '', true);
  }

  tabLogin?.addEventListener('click', () => switchAuthMode('login'));
  tabReg?.addEventListener('click', () => switchAuthMode('register'));

  document.querySelectorAll('[data-toggle-pw]').forEach(btn => {
    btn.addEventListener('click', () => {
      const inp = document.getElementById(btn.dataset.togglePw);
      if (!inp) return;
      const isPw = inp.type === 'password';
      inp.type = isPw ? 'text' : 'password';
      btn.textContent = isPw ? 'Hide' : 'Show';
    });
  });

  async function loadAccount(user) {
    currentUser = user || null;
    currentProfile = null;
    currentIsAdmin = false;
    if (!sb || !currentUser) {
      syncAuthUI();
      return;
    }
    const [profileRes, adminRes] = await Promise.all([
      sb.from('profiles').select('*').eq('id', currentUser.id).maybeSingle(),
      sb.from('admin_users').select('user_id').eq('user_id', currentUser.id).maybeSingle()
    ]);
    if (profileRes.error) console.error(profileRes.error);
    if (adminRes.error) console.error(adminRes.error);
    currentProfile = profileRes.data || null;
    currentIsAdmin = Boolean(adminRes.data);

    if (!currentProfile) {
      const meta = currentUser.user_metadata || {};
      const insertRes = await sb.from('profiles').insert({
        id: currentUser.id,
        full_name: meta.full_name || meta.name || '',
        phone: meta.phone || '',
        country: 'India'
      }).select('*').maybeSingle();
      if (!insertRes.error) currentProfile = insertRes.data;
    }
    syncAuthUI();
    prefillCheckoutFromSession();
  }

  // Google OAuth (bag is already saved in localStorage before redirect)
  document.querySelectorAll('[data-google-login]').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!sb) { setMsg('pjLoginMsg', 'Login service could not load. Please refresh.'); return; }
      window.PereiraApp?.saveBagToStorage?.();
      btn.disabled = true;
      const r = await sb.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin + window.location.pathname }
      });
      if (r.error) {
        btn.disabled = false;
        setMsg('pjLoginMsg', 'Google sign-in failed: ' + r.error.message);
      }
    });
  });

  loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!sb) { setMsg('pjLoginMsg', 'Login service could not load. Please refresh.'); return; }
    const email = (document.getElementById('pjLoginEmail')?.value || '').trim().toLowerCase();
    const pw = document.getElementById('pjLoginPassword')?.value || '';
    if (!email || !pw) { setMsg('pjLoginMsg', 'Please enter your email and password.'); return; }
    const btn = document.getElementById('pjLoginSubmit');
    if (btn) { btn.disabled = true; btn.textContent = 'Signing in...'; }
    try {
      const { data, error } = await sb.auth.signInWithPassword({ email, password: pw });
      if (error) throw error;
      await loadAccount(data.user);
      const s = getSession();
      showToast(s?.role === 'admin' ? `Signed in as Admin · ${s.name}` : `Welcome back, ${(s?.name || 'Customer').split(' ')[0]}!`);
      openRoleDestination();
    } catch (err) {
      setMsg('pjLoginMsg', friendlyError(err, 'Could not sign in.'));
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = 'Sign In'; }
    }
  });

  // Forgot Password
  document.getElementById('pjForgotBtn')?.addEventListener('click', async () => {
    if (!sb) return;
    const email = (document.getElementById('pjLoginEmail')?.value || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      setMsg('pjLoginMsg', 'Enter your email address above first, then tap Forgot password.');
      return;
    }
    const { error } = await sb.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + window.location.pathname
    });
    if (error) setMsg('pjLoginMsg', friendlyError(error, 'Could not send reset email.'));
    else setMsg('pjLoginMsg', 'If this email has an account, a password reset link has been sent. Open it to set a new password.', true);
  });

  // Fix (e): Resend Verification Email
  document.getElementById('pjResendVerifyBtn')?.addEventListener('click', async () => {
    if (!sb) return;
    const email = (document.getElementById('pjLoginEmail')?.value || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      setMsg('pjLoginMsg', 'Enter your registered email above first, then tap Resend verification email.');
      return;
    }
    const btn = document.getElementById('pjResendVerifyBtn');
    if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }
    try {
      const { error } = await sb.auth.resend({
        type: 'signup',
        email,
        options: { emailRedirectTo: window.location.origin + window.location.pathname }
      });
      if (error) throw error;
      setMsg('pjLoginMsg', 'Verification email resent! Please check your inbox and spam folder.', true);
    } catch (err) {
      setMsg('pjLoginMsg', friendlyError(err, 'Could not resend verification email.'));
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = 'Resend verification email'; }
    }
  });

  // Fix (e): Set New Password Recovery Form
  document.getElementById('pjRecoveryForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!sb) return;
    const p1 = document.getElementById('pjNewPassword')?.value || '';
    const p2 = document.getElementById('pjConfirmPassword')?.value || '';
    if (p1.length < 6) {
      setMsg('pjRecoveryMsg', 'Password must be at least 6 characters.');
      return;
    }
    if (p1 !== p2) {
      setMsg('pjRecoveryMsg', 'Passwords do not match.');
      return;
    }
    const btn = document.getElementById('pjRecoverySubmit');
    if (btn) { btn.disabled = true; btn.textContent = 'Updating...'; }
    try {
      const { error } = await sb.auth.updateUser({ password: p1 });
      if (error) throw error;
      setMsg('pjRecoveryMsg', '✓ Password updated! You are now signed in.', true);
      showToast('Password updated successfully');
      if (window.location.hash && window.location.hash.includes('type=recovery')) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      setTimeout(() => closeAllAuthModals(), 1100);
    } catch (err) {
      setMsg('pjRecoveryMsg', friendlyError(err, 'Could not update password. Please request a fresh reset link.'));
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = 'Update Password'; }
    }
  });

  regForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!sb) { setMsg('pjRegMsg', 'Signup service could not load. Please refresh.'); return; }
    const name = (document.getElementById('pjRegName')?.value || '').trim();
    const email = (document.getElementById('pjRegEmail')?.value || '').trim().toLowerCase();
    const phone = (document.getElementById('pjRegPhone')?.value || '').trim();
    const pw = document.getElementById('pjRegPassword')?.value || '';
    if (!name || !email || !email.includes('@')) {
      setMsg('pjRegMsg', 'Please enter your name and a valid email.');
      return;
    }
    if (pw.length < 6) {
      setMsg('pjRegMsg', 'Password must be at least 6 characters.');
      return;
    }
    const btn = document.getElementById('pjRegSubmit');
    if (btn) { btn.disabled = true; btn.textContent = 'Creating account...'; }
    try {
      const { data, error } = await sb.auth.signUp({
        email,
        password: pw,
        options: {
          data: { full_name: name, phone },
          emailRedirectTo: window.location.origin + window.location.pathname
        }
      });
      if (error) throw error;
      if (!data.session) {
        switchAuthMode('login');
        const eEl = document.getElementById('pjLoginEmail');
        if (eEl) eEl.value = email;
        setMsg('pjLoginMsg', 'Account created! Check your email for the verification link, or tap "Resend verification email" below.', true);
        return;
      }
      await loadAccount(data.user);
      if (currentUser) {
        await saveProfileAddress({ full_name: name, phone, country: 'India' });
      }
      showToast(`Account created · Welcome, ${name.split(' ')[0]}!`);
      openRoleDestination();
    } catch (err) {
      setMsg('pjRegMsg', friendlyError(err, 'Could not create account.'));
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = 'Create Client Account'; }
    }
  });

  async function signOut() {
    try { if (sb) await sb.auth.signOut(); } catch (_) {}
    currentUser = null;
    currentProfile = null;
    currentIsAdmin = false;
    closeAllAuthModals();
    syncAuthUI();
    showToast('Signed out successfully');
  }
  document.getElementById('pjClientLogoutBtn')?.addEventListener('click', signOut);
  document.getElementById('pjAdminLogoutBtn')?.addEventListener('click', signOut);

  document.querySelectorAll('[data-client-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      const t = btn.dataset.clientTab;
      document.querySelectorAll('[data-client-tab]').forEach(b => b.classList.toggle('active', b === btn));
      document.getElementById('pjClientPaneOrders')?.classList.toggle('active', t === 'orders');
      document.getElementById('pjClientPaneProfile')?.classList.toggle('active', t === 'profile');
    });
  });

  function formatItemLine(i) {
    const parts = [
      esc(i.team),
      i.kitLabel ? esc(i.kitLabel) : '',
      esc(i.verLabel || 'Fan Version'),
      `Size ${esc(i.size)}`,
      i.printLabel ? `Print: ${esc(i.printLabel)}` : '',
      (Array.isArray(i.badges) && i.badges.length) ? `Badges: ${esc(i.badges.join(', '))}` : '',
      `×${esc(i.qty || 1)}`
    ].filter(Boolean);
    return parts.join(' · ');
  }

  function mapOrder(row) {
    return {
      dbId: row.id,
      id: row.order_ref,
      customerName: row.customer_name,
      phone: row.phone,
      destination: [row.address, row.city, row.state, row.pincode, row.country].filter(Boolean).join(', '),
      paymentMethod: row.payment_method,
      subtotal: Number(row.subtotal || 0),
      discount: Number(row.discount || 0),
      shipping: Number(row.shipping || 0),
      total: Number(row.total || 0),
      currency: row.currency || 'INR',
      status: row.status || 'Awaiting payment',
      createdAt: row.created_at,
      items: Array.isArray(row.items) ? row.items : []
    };
  }

  async function renderClientAccount() {
    const s = getSession();
    if (!s || !sb) return;
    const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val || ''; };
    setTxt('pjClientAvatar', getInitials(s.name));
    setTxt('pjClientName', s.name);
    setTxt('pjClientEmail', s.email);
    setVal('pjProfName', s.name);
    setVal('pjProfPhone', s.phone);
    setVal('pjProfAddress', s.address);
    setVal('pjProfCity', s.city);
    setVal('pjProfState', s.state);
    setVal('pjProfPin', s.pincode);
    setVal('pjProfCountry', 'India');

    const listEl = document.getElementById('pjClientOrdersList');
    if (!listEl) return;
    listEl.innerHTML = '<div class="pj-empty-note">Loading your orders...</div>';
    const { data, error } = await sb.from('orders').select('*').order('created_at', { ascending: false });
    if (error) {
      listEl.innerHTML = `<div class="pj-empty-note">${esc(friendlyError(error, 'Could not load orders.'))}</div>`;
      return;
    }
    const orders = (data || []).map(mapOrder);
    if (!orders.length) {
      listEl.innerHTML = '<div class="pj-empty-note">You have not placed any orders yet. Add a jersey to your bag and check out to see your order history here!</div>';
      return;
    }
    listEl.innerHTML = orders.map(o => `
      <div class="pj-row-card">
        <div style="min-width:0;">
          <div style="font-size:14px;font-weight:800;color:#141414;">${esc(o.id)} <span class="pj-status-pill pj-status-${esc(o.status.replace(/\s+/g, '-'))}">${esc(o.status)}</span></div>
          <div style="font-size:12.5px;color:#57534E;margin-top:4px;">${o.items.map(formatItemLine).join(' | ')}</div>
          <div style="font-size:11.5px;color:#78716C;margin-top:3px;">${new Date(o.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })} · ${esc(o.paymentMethod || 'Razorpay')}</div>
        </div>
        <div style="font-size:15px;font-weight:800;color:#141414;">₹${Number(o.total || 0).toLocaleString('en-IN')}</div>
      </div>
    `).join('');
  }

  document.getElementById('pjClientProfileForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const s = getSession();
    if (!s || !sb) return;
    const payload = {
      full_name: (document.getElementById('pjProfName')?.value || '').trim() || s.name,
      phone: (document.getElementById('pjProfPhone')?.value || '').trim(),
      address: (document.getElementById('pjProfAddress')?.value || '').trim(),
      city: (document.getElementById('pjProfCity')?.value || '').trim(),
      state: (document.getElementById('pjProfState')?.value || '').trim(),
      pincode: (document.getElementById('pjProfPin')?.value || '').trim(),
      country: 'India'
    };
    const { data, error } = await sb.from('profiles').update(payload).eq('id', s.userId).select('*').maybeSingle();
    if (error) {
      setMsg('pjProfMsg', friendlyError(error, 'Could not save profile.'));
      return;
    }
    currentProfile = data || { ...currentProfile, ...payload };
    try { await sb.auth.updateUser({ data: { full_name: payload.full_name, phone: payload.phone } }); } catch (_) {}
    syncAuthUI();
    prefillCheckoutFromSession();
    renderClientAccount();
    setMsg('pjProfMsg', '✓ Profile saved online! Checkout fields will auto-fill.', true);
  });

  // =========================================================================
  // SUPABASE PRODUCTS CATALOG (Replaces localStorage custom drops)
  // =========================================================================
  function mapProductToDrop(p) {
    const teamName = p.team || p.title;
    return {
      productId: p.id,
      is2DOnly: true,
      rackId: p.rack_id || 'premier-league',
      rackName: p.rack_name || 'Premier League',
      team: p.title,
      kitLabel: p.kit_label || 'New Drop',
      kitColor: '#141414',
      logoKey: teamName,
      title: p.title,
      price: Number(p.fan_price || 999),
      code: String(teamName).slice(0, 3).toUpperCase(),
      word: String(teamName).toUpperCase(),
      wordColor: '#C9A45C',
      imgFront: p.img_front_url,
      imgBack: p.img_back_url || p.img_front_url,
      bgFront: '#141414',
      bgBack: '#141414'
    };
  }

  async function fetchSupabaseDrops() {
    if (!sb) return [];
    const { data, error } = await sb
      .from('products')
      .select('*')
      .eq('active', true)
      .order('created_at', { ascending: false });
    if (error) {
      console.warn('Products table not ready yet:', error.message);
      return [];
    }
    return data || [];
  }

  async function refreshStorefrontDrops() {
    const rows = await fetchSupabaseDrops();
    const mapped = rows.map(mapProductToDrop);
    if (window.__PJ_REFRESH_NEW_ARRIVALS) {
      window.__PJ_REFRESH_NEW_ARRIVALS(mapped);
    }
    return rows;
  }

  async function uploadProductImage(file, slugPrefix) {
    const ext = (file.name.split('.').pop() || 'webp').toLowerCase().replace(/[^a-z0-9]/g, '') || 'webp';
    const path = `drops/${Date.now()}-${slugPrefix}.${ext}`;
    const { error } = await sb.storage.from(PRODUCT_BUCKET).upload(path, file, {
      cacheControl: '31536000',
      upsert: false,
      contentType: file.type || 'image/webp'
    });
    if (error) throw error;
    const { data } = sb.storage.from(PRODUCT_BUCKET).getPublicUrl(path);
    return data.publicUrl;
  }

  document.querySelectorAll('[data-admin-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!requireRole('admin')) { closeAllAuthModals(); return; }
      const t = btn.dataset.adminTab;
      document.querySelectorAll('[data-admin-tab]').forEach(b => b.classList.toggle('active', b === btn));
      ['overview', 'orders', 'catalog', 'users'].forEach(key => {
        const pane = document.getElementById('pjAdminPane' + key.charAt(0).toUpperCase() + key.slice(1));
        pane?.classList.toggle('active', key === t);
      });
    });
  });

  async function renderAdminDashboard() {
    if (!requireRole('admin') || !sb) { closeAllAuthModals(); return; }
    const s = getSession();
    const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setTxt('pjAdminAvatar', getInitials(s.name));
    setTxt('pjAdminName', s.name);
    setTxt('pjAdminEmail', s.email + ' · Full Store Control');

    const [ordersRes, profilesRes, dropsRows] = await Promise.all([
      sb.from('orders').select('*').order('created_at', { ascending: false }),
      sb.from('profiles').select('*').order('created_at', { ascending: false }),
      fetchSupabaseDrops()
    ]);
    if (ordersRes.error || profilesRes.error) {
      showToast(friendlyError(ordersRes.error || profilesRes.error, 'Could not load admin data.'));
      return;
    }
    const orders = (ordersRes.data || []).map(mapOrder);
    const users = profilesRes.data || [];
    const builtInCount = (window.__PJ_BUILTIN_NEW_ARRIVALS || []).length;
    const rev = orders
      .filter(o => o.status === 'Paid' || o.status === 'Confirmed' || o.status === 'Shipped' || o.status === 'Delivered')
      .reduce((acc, o) => acc + Number(o.total || 0), 0);

    setTxt('pjKpiRevenue', '₹' + rev.toLocaleString('en-IN'));
    setTxt('pjKpiOrders', String(orders.length));
    setTxt('pjKpiJerseys', String(builtInCount + dropsRows.length));
    setTxt('pjKpiUsers', String(users.length));

    const recentEl = document.getElementById('pjAdminRecentOrders');
    if (recentEl) {
      recentEl.innerHTML = orders.length ? orders.slice(0, 4).map(o => `
        <div class="pj-row-card">
          <div>
            <div style="font-size:13.5px;font-weight:800;">${esc(o.id)} · ${esc(o.customerName)} <span class="pj-status-pill pj-status-${esc(o.status.replace(/\s+/g, '-'))}">${esc(o.status)}</span></div>
            <div style="font-size:12px;color:#57534E;margin-top:2px;">${o.items.map(formatItemLine).join(' | ')}</div>
          </div>
          <div style="font-size:14px;font-weight:800;">₹${Number(o.total || 0).toLocaleString('en-IN')}</div>
        </div>
      `).join('') : '<div class="pj-empty-note">No orders placed yet.</div>';
    }

    const ordersEl = document.getElementById('pjAdminOrdersList');
    if (ordersEl) {
      const statuses = ['Awaiting payment', 'Paid', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
      ordersEl.innerHTML = orders.length ? orders.map(o => `
        <div class="pj-row-card">
          <div style="flex:1;min-width:220px;">
            <div style="font-size:14px;font-weight:800;">${esc(o.id)} · ${esc(o.customerName)}</div>
            <div style="font-size:12px;color:#57534E;margin-top:3px;">${o.items.map(formatItemLine).join(' | ')}</div>
            <div style="font-size:11.5px;color:#78716C;margin-top:3px;">${esc(o.destination)} · ${esc(o.phone)} · ${esc(o.paymentMethod || 'Razorpay')} · <strong>₹${Number(o.total || 0).toLocaleString('en-IN')}</strong></div>
          </div>
          <select class="pj-select" data-order-status-id="${esc(o.dbId)}" data-order-ref="${esc(o.id)}" style="width:auto;min-width:155px;padding:7px 10px;font-size:12.5px;font-weight:700;">
            ${statuses.map(st => `<option value="${st}" ${o.status === st ? 'selected' : ''}>${st}</option>`).join('')}
          </select>
        </div>
      `).join('') : '<div class="pj-empty-note">No client orders yet.</div>';

      ordersEl.querySelectorAll('[data-order-status-id]').forEach(sel => {
        sel.addEventListener('change', async () => {
          if (!requireRole('admin')) return;
          const { error } = await sb.from('orders').update({ status: sel.value }).eq('id', sel.dataset.orderStatusId);
          if (error) {
            showToast(friendlyError(error, 'Could not update order.'));
            renderAdminDashboard();
            return;
          }
          showToast(`Order ${sel.dataset.orderRef} marked ${sel.value}`);
          renderAdminDashboard();
        });
      });
    }

    const catEl = document.getElementById('pjAdminCatalogList');
    if (catEl) {
      catEl.innerHTML = dropsRows.length ? dropsRows.map(d => `
        <div class="pj-row-card">
          <div style="display:flex;align-items:center;gap:12px;">
            <img src="${esc(d.img_front_url)}" alt="${esc(d.title)}" loading="lazy" style="width:48px;height:60px;object-fit:cover;border-radius:8px;border:1px solid #E5DFD0;" />
            <div>
              <div style="font-size:14px;font-weight:800;">${esc(d.title)}</div>
              <div style="font-size:12px;color:#57534E;">${esc(d.rack_name)} · Fan ₹${Number(d.fan_price || 999).toLocaleString('en-IN')} / Player ₹${Number(d.player_price || 1499).toLocaleString('en-IN')}</div>
            </div>
          </div>
          <button type="button" class="pj-btn sm danger" data-del-product-id="${esc(d.id)}" data-del-product-title="${esc(d.title)}">Remove</button>
        </div>
      `).join('') : '<div class="pj-empty-note">No admin-published drops in Supabase products table yet.</div>';

      catEl.querySelectorAll('[data-del-product-id]').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (!requireRole('admin')) return;
          const { error } = await sb.from('products').delete().eq('id', btn.dataset.delProductId);
          if (error) {
            showToast(friendlyError(error, 'Could not delete product.'));
            return;
          }
          await refreshStorefrontDrops();
          showToast(`Removed ${btn.dataset.delProductTitle}`);
          renderAdminDashboard();
        });
      });
    }

    const usersEl = document.getElementById('pjAdminUsersList');
    if (usersEl) {
      usersEl.innerHTML = users.length ? users.map(u => {
        const isSelf = u.id === s.userId;
        const place = [u.city, u.state, u.country].filter(Boolean).join(', ');
        return `
          <div class="pj-row-card">
            <div>
              <div style="font-size:14px;font-weight:800;">${esc(u.full_name || 'Customer')} <span class="pj-role-badge ${isSelf ? '' : 'client'}">${isSelf ? 'admin' : 'client'}</span>${isSelf ? ' <span style="font-size:11px;color:#78716C;">(You)</span>' : ''}</div>
              <div style="font-size:12px;color:#57534E;margin-top:2px;">${esc(u.phone || 'No phone saved')}${place ? ' · ' + esc(place) : ''}</div>
              <div style="font-size:11.5px;color:#78716C;margin-top:2px;">${esc(u.address || '')}${u.pincode ? ' · ' + esc(u.pincode) : ''}</div>
            </div>
          </div>
        `;
      }).join('') + '<div class="pj-empty-note">Admin access is managed exclusively via Supabase SQL Editor (admin_users table is read-only from client).</div>'
      : '<div class="pj-empty-note">No registered users yet.</div>';
    }
  }

  document.getElementById('pjAdminAddJerseyForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!requireRole('admin') || !sb) return;
    const title = (document.getElementById('pjCatTitle')?.value || '').trim();
    const team = (document.getElementById('pjCatTeam')?.value || '').trim();
    const leagueVal = (document.getElementById('pjCatLeague')?.value || 'premier-league|Premier League').split('|');
    const fanPrice = Number(document.getElementById('pjCatPrice')?.value || 999);
    const frontFile = document.getElementById('pjCatImgFront')?.files?.[0];
    const detailFile = document.getElementById('pjCatImgDetail')?.files?.[0];
    if (!title || !team || !frontFile) {
      setMsg('pjCatMsg', 'Please provide title, team name, and a front photo.');
      return;
    }
    const submitBtn = e.target.querySelector('button[type="submit"]');
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Uploading to Supabase...'; }
    try {
      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const imgFrontUrl = await uploadProductImage(frontFile, `${slug}-front`);
      const imgBackUrl = detailFile ? await uploadProductImage(detailFile, `${slug}-back`) : imgFrontUrl;
      const { error } = await sb.from('products').insert({
        sku: slug,
        title,
        team,
        rack_id: leagueVal[0],
        rack_name: leagueVal[1],
        kit_label: 'New Drop',
        fan_price: fanPrice,
        player_price: Math.max(fanPrice + 500, 1499),
        img_front_url: imgFrontUrl,
        img_back_url: imgBackUrl,
        active: true
      });
      if (error) throw error;
      await refreshStorefrontDrops();
      e.target.reset();
      setMsg('pjCatMsg', `✓ Published "${title}" to Supabase! Live for all visitors now.`, true);
      showToast(`Published ${title}`);
      renderAdminDashboard();
    } catch (err) {
      setMsg('pjCatMsg', friendlyError(err, 'Could not upload jersey. Verify Supabase products table & product-images bucket.'));
    } finally {
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Publish Jersey Drop to Store'; }
    }
  });

  async function loadAnnouncement() {
    if (!sb) return;
    try {
      const { data } = await sb.from('store_settings').select('announcement').eq('id', 1).maybeSingle();
      const text = String(data?.announcement || '').trim();
      const el = document.querySelector('.announcement-text');
      if (el && text) el.textContent = text;
    } catch (_) {}
  }

  window.PereiraAuth = {
    supabase: sb,
    ready: authReady,
    getSession,
    getAccessToken,
    requireRole,
    openLogin,
    openAccount: openRoleDestination,
    saveProfileAddress
  };

  (async function boot() {
    document.getElementById('openBagBtn')?.addEventListener('click', prefillCheckoutFromSession);
    loadAnnouncement();
    refreshStorefrontDrops();

    if (!sb) {
      console.error('Supabase JS could not load.');
      authReadyResolve();
      return;
    }

    const hashHasRecovery = window.location.hash.includes('type=recovery') || window.location.search.includes('type=recovery');

    try {
      const { data } = await sb.auth.getSession();
      await loadAccount(data.session?.user || null);
      if (hashHasRecovery && data.session) {
        openRecoveryModal();
      }
    } catch (err) {
      console.error(err);
      syncAuthUI();
    } finally {
      authReadyResolve();
    }

    sb.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setTimeout(() => { openRecoveryModal(); }, 0);
      }
      setTimeout(() => { loadAccount(session?.user || null); }, 0);
    });
  })();
})();
