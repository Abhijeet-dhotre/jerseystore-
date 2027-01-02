(function(){
  // Clean-route router (Next.js port adaptation of the original hash router).
  // Original: clicking a section set location.hash to '#/season' etc. and
  // reloads depended on that hash. Now the URL pathname is the route:
  // /, /season, /retro, /full-sleeves, /international, /clearance, /fan-set,
  // /winter, /cricket, /admin. Legacy hashes (#/season, #/full, #/fanset, ...)
  // are converted to the clean route on load / hashchange. Overlay open/close,
  // logo, section Back buttons and browser back/forward all stay in sync via
  // history.pushState — no full reload, original scripts keep running.
  var ROUTES={
    'season':{fn:'openSeasonPreview',id:'seasonPreview'},
    'retro':{fn:'openRetroPreview',id:'retroPreview'},
    'full-sleeves':{fn:'openFullPreview',id:'fullPreview'},
    'international':{fn:'openIntlPreview',id:'intlPreview'},
    'clearance':{fn:'openClearancePreview',id:'clearancePreview'},
    'player-version':{fn:'openPlayerPreview',id:'playerPreview'},
    'fan-set':{fn:'openFansetPreview',id:'fansetPreview'},
    'winter':{fn:'openWinterPreview',id:'winterPreview'},
    'cricket':{fn:'openCricketPreview',id:'cricketPreview'}
  };
  var LEGACY={'season':'season','retro':'retro','full':'full-sleeves','full-sleeves':'full-sleeves','international':'international','intl':'international','clearance':'clearance','player':'player-version','player-version':'player-version','fanset':'fan-set','fan-set':'fan-set','winter':'winter','cricket':'cricket','admin':'admin'};
  var userNavigated=false;
  var initialRoute=null;
  var initialDone=false;
  var navSeq=0; // bumped on every navigation; stale timers check it
  var suppressPopUntil=0; // ignore the popstate from consuming a menu/search entry

  function pathRoute(){
    var p=location.pathname.replace(/\/+$/,'')||'/';
    if(p==='/')return null;
    var k=p.slice(1);
    if(ROUTES[k]||k==='admin')return k;
    var tm=p.match(/^\/([a-z-]+)\/team\/[a-z0-9-]+$/);
    if(tm&&ROUTES[tm[1]])return tm[1]; /* team filter route: section part */
    return null;
  }
  function hashRoute(){
    var h=location.hash||'';
    if(!h)return undefined;
    if(h.indexOf('type=recovery')>-1||h.indexOf('access_token')>-1)return undefined; // auth hashes: leave alone
    var k=h.replace(/^#\/?/,'').replace(/\/+$/,'');
    if(k===''||k==='top')return null;
    return LEGACY.hasOwnProperty(k)?LEGACY[k]:undefined;
  }
  function urlFor(route){return route?'/'+route:'/';}
  function pushRoute(route){
    // app.js pushes a same-URL history entry when the menu/search opens
    // (state.overlay). Navigating from inside it must REPLACE that entry,
    // not stack a new one on top — otherwise browser Back lands on the
    // duplicate menu entry and appears to do nothing / resurfaces sections.
    var overlayEntry=!!(history.state&&(history.state.overlay==='menu'||history.state.overlay==='search'));
    if(!overlayEntry&&location.pathname===(route?'/'+route:'/')&&!location.hash)return;
    try{
      if(overlayEntry)history.replaceState({pjRoute:route||null},'',urlFor(route));
      else history.pushState({pjRoute:route||null},'',urlFor(route));
    }catch(e){}
  }
  function replaceRoute(route){
    try{history.replaceState({pjRoute:route||null},'',urlFor(route));}catch(e){}
  }
  function sectionEl(route){return document.getElementById(ROUTES[route].id);}
  function closeSections(exceptRoute){
    Object.keys(ROUTES).forEach(function(r){
      if(r===exceptRoute)return;
      var sec=sectionEl(r);
      if(sec){sec.classList.remove('open');sec.classList.remove('closing');sec.style.display='';}
    });
    if(!exceptRoute){document.body.classList.remove('sp-open');document.body.style.overflow='';}
  }
  function openSection(route,sync){
    var orig=window['__pjOrig_'+ROUTES[route].fn];
    if(!orig)return false;
    var seq=++navSeq;
    closeSections(route);
    orig();
    if(sync)pushRoute(route);
    // A section Back button leaves a 300ms "closing" timeout that removes
    // .open unconditionally; reopening the same section inside that window
    // would be closed again underneath a section URL. Re-assert once.
    setTimeout(function(){
      if(seq!==navSeq)return;
      var sec=sectionEl(route);
      if(sec&&!sec.classList.contains('open')&&pathRoute()===route){
        closeSections(route);orig();
      }
    },420);
    return true;
  }
  function openAdmin(){
    var tries=0;
    var t=setInterval(function(){
      tries++;
      var auth=window.PereiraAuth;
      if(auth&&auth.openAccount){clearInterval(t);auth.openAccount();}
      else if(tries>50)clearInterval(t);
    },300);
  }
  function goHome(sync){
    navSeq++;
    closeSections(null);
    if(sync)pushRoute(null);
  }

  // Wrap every section opener so ALL entry points (rack/section bar in app.js,
  // mobile menu data-sp-nav, badge row, search) sync the clean URL, and opening
  // one section closes any other section overlay underneath it.
  Object.keys(ROUTES).forEach(function(route){
    var fn=ROUTES[route].fn;
    var orig=window[fn];
    if(typeof orig!=='function')return;
    window['__pjOrig_'+fn]=orig;
    window[fn]=function(){
      userNavigated=true;
      openSection(route,true);
    };
  });
  window.__pjOpenRoute=function(route){if(ROUTES[route]){userNavigated=true;openSection(route,true);}};
  window.__pjGoHome=function(){userNavigated=true;goHome(true);};
  // Buy-route support (buy-routes.js): open/close sections without pushing
  // a history entry, so browser Back from /<slug>/buy restores the origin
  // section without truncating the Forward stack.
  window.__pjOpenRouteNoPush=function(route){if(ROUTES[route]){userNavigated=true;openSection(route,false);}};
  window.__pjCloseSections=function(){closeSections(null);};

  // Capture-phase navigation sync. Original handlers still run afterwards;
  // this only guarantees the section invariant: exactly one section overlay
  // open at a time, and home-bound entry points close the open section
  // instead of rendering home/detail underneath it (the reported overlap:
  // menu league/collection jumps and search results opened below the
  // section overlay, URL still on the section route).
  document.addEventListener('click',function(e){
    if(!e.target.closest)return;
    var back=e.target.closest('.sp-page-back,#seasonBackBtn,#intlBackBtn');
    if(back){userNavigated=true;navSeq++;pushRoute(null);return;}
    var logo=e.target.closest('.brand-logo,#pjaBrandLogo');
    if(logo){
      e.preventDefault(); // href="#top" must not put a hash in the URL
      userNavigated=true;
      goHome(true);
      return;
    }
    // Home-bound: menu league/collection jumps, menu home actions, desktop
    // nav, rack tabs, and search result cards (detail view is home content).
    var homeBound=e.target.closest('#mmLeaguesList .mm-sub-item,[data-mm-jump-rack],[data-mm-action="home"],[data-mm-action="rail"],.nav-link[data-nav="home"],.nav-link[data-nav="rail"],.nav-link[data-nav="football"],.srch-card');
    if(homeBound){
      var anyOpen=Object.keys(ROUTES).some(function(r){var s=sectionEl(r);return s&&s.classList.contains('open');});
      if(anyOpen||pathRoute()){userNavigated=true;goHome(true);}
      return;
    }
    // Closing menu/search by button/backdrop: consume the same-URL history
    // entry app.js pushed for it, so Back doesn't land on a duplicate.
    var closeMenu=e.target.closest('#closeMobileMenuBtn,[data-close-modal="mobileMenuModal"]')||e.target.id==='mobileMenuModal';
    var closeSearch=e.target.closest('[data-close-modal="findTeamModal"]')||e.target.id==='findTeamModal';
    var tag=closeMenu?'menu':(closeSearch?'search':null);
    if(tag&&history.state&&history.state.overlay===tag){
      suppressPopUntil=Date.now()+600;
      setTimeout(function(){try{history.back();}catch(err){}},30);
    }
  },true);

  // Invariant enforcement + fallback sync. All section overlays share
  // z-index 9999, so two .open sections stack by DOM order — one renders
  // below the other (the reported bug). If any path ever opens a second
  // section, immediately close every other one, keeping the URL's section.
  // If a section closes by any other path and the URL still points at a
  // section, bring the URL home (replace, no extra entry).
  if(window.MutationObserver){
    var syncTimer=null;
    var observer=new MutationObserver(function(){
      var openRoutes=Object.keys(ROUTES).filter(function(r){var s=sectionEl(r);return s&&s.classList.contains('open');});
      if(openRoutes.length>1){
        var keep=pathRoute();
        if(openRoutes.indexOf(keep)===-1)keep=openRoutes[openRoutes.length-1];
        closeSections(keep);
        var kept=sectionEl(keep);
        if(kept){kept.classList.add('open');document.body.classList.add('sp-open');document.body.style.overflow='hidden';}
      }
      if(syncTimer)return;
      syncTimer=setTimeout(function(){
        syncTimer=null;
        if(!initialDone)return;
        var cur=pathRoute();
        if(!cur||cur==='admin')return;
        if(document.querySelector('.rail-scene.detail-open')||document.body.classList.contains('mob-buy-open'))return;
        var anyOpen=Object.keys(ROUTES).some(function(r){var s=sectionEl(r);return s&&s.classList.contains('open');});
        if(!anyOpen)replaceRoute(null);
      },350);
    });
    Object.keys(ROUTES).forEach(function(r){var s=sectionEl(r);if(s)observer.observe(s,{attributes:true,attributeFilter:['class']});});
  }

  // Browser back/forward: sync overlay to the pathname we landed on. If a
  // modal/detail is on top, app.js's popstate handler closes that instead and
  // the section underneath already matches the URL, so do nothing here.
  window.addEventListener('popstate',function(){
    if(Date.now()<suppressPopUntil)return; // consuming a menu/search entry
    if(/^\/[^\/]+\/buy\/?$/.test(location.pathname))return; // buy route: buy-routes.js syncs
    if(/\/(team\/|search(\/|$)|admin\/)/.test(location.pathname))return; // filter routes: filter-routes.js syncs
    userNavigated=true;
    var topModal=document.querySelector('#bagModal.open,#mobileMenuModal.open,#findTeamModal.open,.rail-scene.detail-open');
    if(topModal)return;
    var route=pathRoute();
    if(route&&ROUTES[route]){
      var sec=sectionEl(route);
      if(sec&&sec.classList.contains('open'))return; // already showing it
      openSection(route,false);
    }else if(route==='admin'){
      closeSections(null);
      openAdmin();
    }else{
      goHome(false);
    }
  });

  // Legacy hash entered/changed after load -> clean route + open section.
  window.addEventListener('hashchange',function(){
    var route=hashRoute();
    if(route===undefined)return; // unknown/auth hash: leave it
    userNavigated=true;
    replaceRoute(route);
    if(route&&ROUTES[route])openSection(route,false);
    else if(route==='admin'){closeSections(null);openAdmin();}
    else goHome(false);
  });

  // Initial load: legacy hash wins over pathname, convert URL immediately so
  // reload/share always carry the clean route; open the section once the
  // original scripts have booted (original-site.tsx calls __pjSyncInitialRoute,
  // with a timed fallback so a missed load event can never strand us on home).
  var fromHash=hashRoute();
  if(fromHash!==undefined){
    initialRoute=fromHash;
    replaceRoute(initialRoute);
  }else{
    initialRoute=pathRoute();
    if(/^\/(search|admin\/)/.test(location.pathname))initialRoute=null;
    else if(/\/team\//.test(location.pathname)){/* team filter route: keep URL, filter-routes.js opens+filters */}
    else if(location.pathname!=='/'&&!initialRoute){
      initialRoute=null; // unknown path: keep URL as-is, show home
    }else{
      replaceRoute(initialRoute);
    }
  }
  function syncInitial(){
    if(initialDone)return;
    initialDone=true;
    if(userNavigated)return; // user already navigated during boot
    if(initialRoute&&ROUTES[initialRoute])openSection(initialRoute,false);
    // /admin modal opening is handled by original-site.tsx (auth lazy-load).
  }
  window.__pjSyncInitialRoute=syncInitial;
  setTimeout(syncInitial,4000);
})();
