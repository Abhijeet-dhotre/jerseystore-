
    // Lazy-load non-critical storefront services after first 3D frame path
    var __pjStart=function(){
      // Port timing fix: in the original, deferred app.js runs before the
      // window load event, so PereiraApp exists when this lazy loader fires.
      // In Next.js the inline scripts load after hydration and this loader
      // could run checkout.js before app.js; checkout.js then bailed on
      // `if (!window.PereiraApp) return` and the bag button was never bound.
      // Wait for PereiraApp (original execution order) before lazy-loading.
      if (!window.PereiraApp) { setTimeout(__pjStart, 100); return; }
      var load = function () {
        var seq = ['https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2', '/js/checkout.js', '/js/auth.js', '/js/admin.js?v=20270102-routes'];
        (function next(i) {
          if (i >= seq.length) return;
          var sc = document.createElement('script');
          sc.src = seq[i];
          sc.onload = sc.onerror = function () { next(i + 1); };
          document.body.appendChild(sc);
        })(0);
      };
      if (window.requestIdleCallback) requestIdleCallback(load, { timeout: 1500 }); else setTimeout(load, 300);
    };
    if(document.readyState==='complete')__pjStart();else window.addEventListener('load',__pjStart);
  