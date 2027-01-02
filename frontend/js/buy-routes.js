(function(){
  /* Per-jersey buy routes (user-requested change 2027-01-02).
     Route pattern: /<jersey-slug>/buy for every jersey, e.g.
     /barcelona-home-25-26-player-version/buy
     Slug = slugified product title. Reserved section names
     (season/retro/full-sleeves/international/clearance/fan-set/winter/
     cricket/admin) get a "-jersey" suffix. Duplicate titles: entries are
     sorted by a stable key (Supabase product id / static card name), the
     first keeps the plain slug, later ones get a short id/index suffix —
     deterministic for the same product set. Renaming a product in admin
     changes its slug (old URL then shows the not-found state); there is
     no slug column in Supabase, the title is the source.
     Registry is built from live Supabase products + the 26 static cards
     (+ home showcase items with no product equivalent), and rebuilt on a
     6s poll, so a jersey added in admin automatically gets a working
     /<slug>/buy URL with no code change or rebuild, and a removed jersey's
     URL stops resolving (not-found state).
     Flash fix: the original card handlers closed the section overlay
     first (300ms "closing" animation), revealing the homepage, and only
     then opened the buying view. Here a capture-phase click handler runs
     before every original handler, shows an opaque buy veil synchronously
     (jersey image + title, above the section overlay), pushes the buy
     route, closes the section underneath the veil and opens the original
     buying view; the veil fades only once the buying view is visible.
     Direct load/reload of a buy route is covered by a server-rendered
     veil (components/original-site.tsx) until the buying view opens. */
  var RESERVED={'season':1,'retro':1,'full-sleeves':1,'international':1,'clearance':1,'fan-set':1,'winter':1,'cricket':1,'admin':1,'buy':1,'terms':1,'privacy':1,'refund':1,'shipping':1,'contact':1,'player-version':1};
  var SECTION_ROUTES={'season':1,'retro':1,'full-sleeves':1,'international':1,'clearance':1,'fan-set':1,'winter':1,'cricket':1,'admin':1};
  var CAT_ROUTE={'season-26-27':'season','international':'international','retro':'retro','full-sleeves':'full-sleeves','clearance':'clearance','fan-set':'fan-set','winter-collection':'winter','cricket':'cricket'};

  function slugify(t){
    var s=(t||'').toLowerCase().normalize? (t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'') : (t||'').toLowerCase();
    s=s.replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
    return s||'jersey';
  }
  var ALIAS={'BRAZ':'Brazil','ARS':'Arsenal','BAYM':'Bayern Munich','NCA':'Newcastle United','AJA':'Ajax','BOR':'Dortmund'};
  var DISPLAY={'BRAZ':'Brazil','ARS':'Arsenal','BAYM':'Bayern Munich','NCA':'Newcastle United','AJA':'Ajax','BOR':'Borussia Dortmund'};
  function canonTeam(t){t=(t||'').trim();if(/^borussia dortmund$/i.test(t))return 'Dortmund';return ALIAS[t.toUpperCase()]||t;}
  function displayTeam(t){t=(t||'').trim();if(DISPLAY[t.toUpperCase()])return DISPLAY[t.toUpperCase()];if(/^dortmund$/i.test(t))return 'Borussia Dortmund';return t;}
  function displayTitle(title,team){
    var t=(title||'').trim();
    var m=t.match(/^(BRAZ|ARS|BAYM|NCA|AJA|BOR)\b/i);
    if(m&&canonTeam(team)===ALIAS[m[1].toUpperCase()])t=DISPLAY[m[1].toUpperCase()]+t.slice(m[1].length);
    return t;
  }
  function norm(t){
    t=(t||'').toLowerCase().replace(/player version/g,'').replace(/master version/g,'');
    t=t.replace(/\bbraz\b/g,'brazil').replace(/\bars\b/g,'arsenal')
       .replace(/\bnca\b/g,'newcastle united').replace(/\baja\b/g,'ajax')
       .replace(/\bbor\b/g,'borussia dortmund').replace(/\bdortmund\b/g,'borussia dortmund').replace(/borussia borussia/g,'borussia')
       .replace(/\bbaym\b/g,'bayern munich').replace(/\bbayern\b(?! munich)/g,'bayern munich')
       .replace(/\bman utd\b/g,'man united').replace(/\bmanchester united\b/g,'man united')
       .replace(/\bmanchester city\b/g,'man city').replace(/\binter milan\b/g,'inter');
    return t.replace(/[^a-z0-9]/g,'');
  }
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function buySlugFromPath(){
    var m=location.pathname.match(/^\/([^\/]+)\/buy\/?$/);
    return m?decodeURIComponent(m[1]):null;
  }

  /* ---------------- registry ---------------- */
  var pjRows=null;           // Supabase products (null = not fetched yet)
  var fetchDone=false;
  var entries=[];            // {key,slug,title,team,price,imgFront,imgBack,source,id,row,card,item,cat}
  var bySlug={},byId={},byNorm={};
  var extraEntries=[]; // fallback entries (related/search titles) kept so their slug resolves on direct load too

  function staticEntries(){
    var out=[];
    document.querySelectorAll('.sp-card:not([data-product-id])').forEach(function(card){
      var imgs=card.querySelectorAll('.sp-img img');
      var sec=card.closest('section');
      out.push({
        key:'static:'+(card.dataset.name||''),source:'static',
        title:(card.dataset.name||'').replace(/\s+/g,' ').trim(),
        team:card.dataset.team||'',price:Number(card.dataset.price)||899,
        imgFront:imgs[0]?imgs[0].src:'',imgBack:imgs[1]?imgs[1].src:(imgs[0]?imgs[0].src:''),
        card:card,cat:card.dataset.categories||(sec&&sec.id==='intlPreview'?'international':'season-26-27')
      });
    });
    return out;
  }
  function rebuild(){
    var list=[];
    (pjRows||[]).forEach(function(r){
      list.push({
        key:'supabase:'+r.id,source:'supabase',id:String(r.id),
        title:r.title||'',team:r.team||'',price:r.fan_price||899,
        imgFront:r.img_front_url||'',imgBack:r.img_back_url||r.img_front_url||'',
        row:r,cat:(r.categories&&r.categories[0])||''
      });
    });
    staticEntries().forEach(function(e){list.push(e);});
    // Home showcase items that are not already a product/static card
    // (France Home 2026, India Cricket ODI, Real Madrid Special Edition,
    // Inter Miami Away) still get their own buy route.
    var buy=window.__pereiraBuy;
    if(buy&&buy.items){
      var known={};
      list.forEach(function(e){known[norm(e.title)]=1;});
      buy.items.forEach(function(it){
        if(!it.title||known[norm(it.title)])return;
        known[norm(it.title)]=1;
        list.push({
          key:'showcase:'+norm(it.title),source:'showcase',title:it.title,
          team:it.team||'',price:it.price||899,
          imgFront:it.imgFront||'',imgBack:it.imgBack||it.imgFront||'',item:it,cat:''
        });
      });
    }
    // Hero rack jerseys (clicking a shirt / "Take it down" opens the buying
    // view without a card click) also get buy routes, so that entry path
    // can sync the URL instead of leaving it at /.
    if(buy&&buy.rackItems){
      var known2={};
      list.forEach(function(e){known2[norm(e.title)]=1;known2[norm(displayTitle(e.title,e.team))]=1;});
      buy.rackItems.forEach(function(it){
        if(!it.title||known2[norm(it.title)])return;
        known2[norm(it.title)]=1;
        list.push({
          key:'rack:'+it.rackId+':'+norm(it.title),source:'rack',title:it.title,
          team:it.team||'',price:it.price||899,
          imgFront:it.imgFront||'',imgBack:it.imgBack||it.imgFront||'',item:it,cat:''
        });
      });
    }
    extraEntries.forEach(function(e){list.push(e);});
    // Deterministic slug assignment.
    var groups={};
    list.forEach(function(e){
      var base=slugify(e.title);
      if(RESERVED[base])base=base+'-jersey';
      e.base=base;
      (groups[base]=groups[base]||[]).push(e);
    });
    Object.keys(groups).forEach(function(base){
      var g=groups[base].slice().sort(function(a,b){return a.key<b.key?-1:a.key>b.key?1:0;});
      g.forEach(function(e,i){
        if(i===0)e.slug=base;
        else{
          var suffix=e.id?String(e.id).replace(/[^a-z0-9]/gi,'').slice(-6).toLowerCase():String(i+1);
          e.slug=base+'-'+suffix;
        }
      });
    });
    entries=list;bySlug={};byId={};byNorm={};
    entries.forEach(function(e){bySlug[e.slug]=e;});
    entries.forEach(function(e){
      // Alias without version suffix, e.g. /bayern-munich-26-27-home/buy
      // resolves to the PLAYER VERSION card entry and canonicalizes to
      // its slug on load. Only when the plain slug is otherwise free.
      var plain=e.slug.replace(/-(player|master)-version$/,'');
      if(plain!==e.slug&&!bySlug[plain])bySlug[plain]=e;
      // Full-name alias slug for code-titled jerseys, e.g.
      // /newcastle-united-home-.../buy resolves to the NCA-titled entry
      // whose canonical slug (from the raw title) is unchanged.
      var aliasSlug=slugify(displayTitle(e.title,e.team));
      if(aliasSlug!==e.slug&&!bySlug[aliasSlug])bySlug[aliasSlug]=e;
      var aliasPlain=aliasSlug.replace(/-(player|master)-version$/,'');
      if(aliasPlain!==aliasSlug&&aliasPlain!==e.slug&&!bySlug[aliasPlain])bySlug[aliasPlain]=e;
      if(e.id)byId[e.id]=e;
      if(!byNorm[norm(e.title)])byNorm[norm(e.title)]=e;
      var dn=norm(displayTitle(e.title,e.team));
      if(!byNorm[dn])byNorm[dn]=e;
    });
    return entries;
  }
  function fetchProducts(){
    var url=window.__PJ_SUPABASE_URL,key=window.__PJ_SUPABASE_KEY;
    if(!url||!key){fetchDone=true;return Promise.resolve(false);}
    return fetch(url+'/rest/v1/products?select=*&active=eq.true&limit=1000',{
      headers:{apikey:key,Authorization:'Bearer '+key}
    }).then(function(r){return r.ok?r.json():Promise.reject(new Error(r.status));})
      .then(function(rows){
        pjRows=rows;fetchDone=true;rebuild();checkCurrentRemoved();
        return true;
      }).catch(function(){
        // Fall back to whatever inline-39 already loaded.
        if(window.__pjProducts){pjRows=window.__pjProducts;rebuild();}
        fetchDone=true;
        return false;
      });
  }

  /* ---------------- veil ---------------- */
  function veilEl(){
    var v=document.getElementById('pjBuyVeil');
    if(!v){
      v=document.createElement('div');
      v.id='pjBuyVeil';v.setAttribute('aria-live','polite');
      document.body.appendChild(v);
    }
    return v;
  }
  function showVeil(entry){
    var v=veilEl();
    var mobile=window.innerWidth<=820&&window.innerHeight>=window.innerWidth;
    v.className='pj-buy-veil'+(mobile?' pj-buy-veil-mobile':'');
    v.innerHTML='<div class="pj-buy-veil-inner">'+
      (entry&&entry.imgFront?'<img src="'+esc(entry.imgFront)+'" alt="">':'')+
      '<div class="pj-buy-veil-title">'+esc(entry?displayTitle(entry.title,entry.team):'')+'</div>'+
      (entry?'<div class="pj-buy-veil-price">₹'+esc(entry.price)+'</div>':'')+
      '</div>';
    v.style.display='flex';v.style.opacity='1';v.style.pointerEvents='auto';
    document.body.classList.add('pj-buy-open');
  }
  function hideVeil(){
    var v=document.getElementById('pjBuyVeil');
    if(!v)return;
    v.style.opacity='0';v.style.pointerEvents='none';
    setTimeout(function(){if(v.style.opacity==='0')v.style.display='none';},220);
  }
  function showNotFound(slug){
    var v=veilEl();
    var mobile=window.innerWidth<=820&&window.innerHeight>=window.innerWidth;
    v.className='pj-buy-veil'+(mobile?' pj-buy-veil-mobile':'');
    v.innerHTML='<div class="pj-buy-veil-inner pj-buy-notfound">'+
      '<div class="pj-buy-veil-title">Jersey not found</div>'+
      '<p>This jersey may have been removed or renamed.</p>'+
      '<button type="button" id="pjBuyNotFoundHome">Back to store</button></div>';
    v.style.display='flex';v.style.opacity='1';v.style.pointerEvents='auto';
    document.body.classList.add('pj-buy-open');
    var btn=document.getElementById('pjBuyNotFoundHome');
    if(btn)btn.addEventListener('click',function(){
      hideVeil();document.body.classList.remove('pj-buy-open');
      currentBuySlug=null;
      try{history.pushState({pjRoute:null},'', '/');}catch(e){}
      if(window.__pjCloseSections)window.__pjCloseSections();
      window.scrollTo(0,0);
    });
  }

  /* ---------------- opening the original buying view ---------------- */
  function waitForBuy(cb,tries){
    tries=tries||0;
    if(window.__pereiraBuy){cb(window.__pereiraBuy);return;}
    if(tries>80){cb(null);return;}
    setTimeout(function(){waitForBuy(cb,tries+1);},100);
  }
  function closeSectionsInstant(){
    if(window.__pjCloseSections){window.__pjCloseSections();return;}
    document.querySelectorAll('.sp-page.open,#seasonPreview.open,#intlPreview.open').forEach(function(s){
      s.classList.remove('open','closing');s.style.display='';
    });
    document.body.classList.remove('sp-open');document.body.style.overflow='';
  }
  function closeModals(){
    ['findTeamModal','mobileMenuModal'].forEach(function(id){
      var m=document.getElementById(id);
      if(m)m.classList.remove('open','active','srch-closing');
    });
  }
  var transitioning=false;
  function openEntry(entry,done){
    transitioning=true;
    waitForBuy(function(buy){
      if(!buy){transitioning=false;if(done)done(false);return;}
      closeModals();
      closeSectionsInstant();
      window.scrollTo(0,0);
      if(entry.source==='supabase'){
        var r=entry.row;
        buy.open2D({is2DOnly:true,rackName:'',team:displayTeam(r.team),kitLabel:displayTitle(r.title,r.team),kitColor:'#111827',
          title:displayTitle(r.title,r.team),price:r.fan_price||899,imgFront:r.img_front_url,
          imgBack:r.img_back_url||r.img_front_url,previewImages:r.preview_images||[],bg:'#0B1E2C',
          word:displayTeam(r.team).toUpperCase(),wordColor:'#C9A24B'});
      }else if(entry.source==='rack'&&entry.item&&buy.jumpRack){
        buy.jumpRack(entry.item);
      }else if(entry.source==='showcase'&&entry.item){
        buy.jump(entry.item);
      }else{
        // Static card: original behaviour matched a showcase item when one
        // exists (3D/detail), otherwise opened the 2D buying view.
        var item=buy.items&&buy.items.find(function(it){return norm(it.title)===norm(entry.title);});
        if(item)buy.jump(item);
        else buy.open2D({is2DOnly:true,rackName:'',team:displayTeam(entry.team),
          kitLabel:displayTitle(entry.title,entry.team).replace(/ PLAYER VERSION$/i,''),kitColor:'#111827',
          title:displayTitle(entry.title,entry.team).replace(/ PLAYER VERSION$/i,''),price:entry.price,
          imgFront:entry.imgFront,imgBack:entry.imgBack,bg:'#0B1E2C',
          word:displayTeam(entry.team).toUpperCase(),wordColor:'#C9A24B'});
      }
      // Reveal only once the buying view is the visible state.
      var checks=0;
      (function reveal(){
        var visible=document.body.classList.contains('mob-buy-open')||
          !!document.querySelector('.rail-scene.detail-open');
        if(visible||++checks>24){
          transitioning=false;
          requestAnimationFrame(function(){requestAnimationFrame(hideVeil);});
          if(done)done(true);
        }else setTimeout(reveal,50);
      })();
    });
  }
  function closeDetailQuiet(){
    if(window.__pereiraBuy&&window.__pereiraBuy.close)window.__pereiraBuy.close();
    document.body.classList.remove('pj-buy-open');
  }

  /* ---------------- navigation ---------------- */
  var currentBuySlug=null;
  var lastFrom=null; // origin state for back-restore (filter/search/scroll)
  function captureFrom(card){
    var sec=card?card.closest('section'):document.querySelector('section.open');
    var route=null;
    if(sec){
      var map={seasonPreview:'season',intlPreview:'international',retroPreview:'retro',fullPreview:'full-sleeves',clearancePreview:'clearance',fansetPreview:'fan-set',winterPreview:'winter',cricketPreview:'cricket'};
      route=map[sec.id]||null;
    }
    if(!route&&SECTION_ROUTES[location.pathname.slice(1)])route=location.pathname.slice(1);
    var from={route:route,scrollTop:sec?sec.scrollTop:0,scrollY:window.scrollY||0,
      team:null,q:'',searchOpen:false,searchQuery:''};
    if(sec){
      var active=sec.querySelector('.sp-badge-item.on');
      if(active)from.team=active.dataset.team;
      var qEl=sec.querySelector('input[type="search"]');
      if(qEl)from.q=qEl.value||'';
    }
    var sm=document.getElementById('findTeamModal');
    if(sm&&sm.classList.contains('open')){
      from.searchOpen=true;
      var input=document.getElementById('teamSearchInput');
      if(input)from.searchQuery=input.value||'';
    }
    from.url=location.pathname+location.search;
    if(window.__pjSearchState)from.searchTeam=window.__pjSearchState().team;
    if(currentBuySlug)from.buySlug=currentBuySlug;
    return from;
  }
  function navigateToBuy(entry,from){
    showVeil(entry); // synchronous, before any original handler can flash home
    lastFrom=from||captureFrom(null);
    currentBuySlug=entry.slug;
    try{
      history.pushState({overlay:'detail',pjBuy:entry.slug,pjFrom:lastFrom},'','/'+entry.slug+'/buy');
    }catch(e){}
    openEntry(entry);
  }
  function restoreOrigin(from){
    closeDetailQuiet();
    currentBuySlug=null;
    hideVeil();
    if(from&&from.buySlug&&bySlug[from.buySlug]){
      // Back to a previous jersey's buy page.
      var prev=bySlug[from.buySlug];
      currentBuySlug=prev.slug;
      if(buySlugFromPath()!==prev.slug){
        try{history.replaceState({overlay:'detail',pjBuy:prev.slug,pjFrom:null},'','/'+prev.slug+'/buy');}catch(e){}
      }
      showVeil(prev);
      openEntry(prev);
      return;
    }
    // Landing entry may carry a stale URL (duplicate overlay entry):
    // the visible view and the URL must agree after restore.
    var wantPath=(from&&from.url)?from.url:((from&&from.route)?'/'+from.route:'/');
    if(location.pathname!==wantPath){
      try{history.replaceState({pjRoute:(from&&from.route)||null},'',wantPath);}catch(e){}
    }
    if(from&&from.route&&window.__pjOpenRouteNoPush){
      window.__pjOpenRouteNoPush(from.route);
      var sec=document.querySelector('section.open');
      if(sec){
        if(from.team){
          sec.querySelectorAll('.sp-badge-item').forEach(function(b){
            var on=b.dataset.team===from.team;
            b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');
          });
        }
        var qEl=sec.querySelector('input[type="search"]');
        if(qEl&&from.q!=null)qEl.value=from.q;
        if(window.__pjApplySection)window.__pjApplySection(sec);
        requestAnimationFrame(function(){sec.scrollTop=from.scrollTop||0;});
      }
    }else{
      closeSectionsInstant();
      requestAnimationFrame(function(){window.scrollTo(0,(from&&from.scrollY)||0);});
    }
    if(from&&from.searchOpen){
      var sm=document.getElementById('findTeamModal');
      var input=document.getElementById('teamSearchInput');
      if(sm){
        sm.classList.add('open');
        if(input){input.value=from.searchQuery||'';input.dispatchEvent(new Event('input',{bubbles:true}));}
        if(from.searchTeam&&window.__pjSetSearchTeam)window.__pjSetSearchTeam(from.searchTeam);
      }
    }
  }
  function checkCurrentRemoved(){
    if(!currentBuySlug||!fetchDone)return;
    if(bySlug[currentBuySlug])return;
    // Product removed/renamed in admin while its buy page is open.
    closeDetailQuiet();
    showNotFound(currentBuySlug);
  }

  /* ---------------- click interception (capture, before originals) ---------------- */
  function entryForCard(card){
    if(card.dataset.productId&&byId[card.dataset.productId])return byId[card.dataset.productId];
    var name=card.dataset.name||'';
    if(name&&byNorm[norm(name)])return byNorm[norm(name)];
    // Card injected before registry fetch finished: build entry from card.
    if(name){
      var imgs=card.querySelectorAll('.sp-img img');
      var e={key:'card:'+name,source:card.dataset.productId?'supabase':'static',
        id:card.dataset.productId||null,title:name,team:card.dataset.team||'',
        price:Number(card.dataset.price)||899,
        imgFront:imgs[0]?imgs[0].src:'',imgBack:imgs[1]?imgs[1].src:(imgs[0]?imgs[0].src:''),
        row:card.dataset.productId?{id:card.dataset.productId,title:name,team:card.dataset.team||'',
          fan_price:Number(card.dataset.price)||899,img_front_url:imgs[0]?imgs[0].src:'',
          img_back_url:imgs[1]?imgs[1].src:(imgs[0]?imgs[0].src:'')}:null,card:card,cat:''};
      e.slug=slugify(e.title);if(RESERVED[e.slug])e.slug+='-jersey';
      return e;
    }
    return null;
  }
  function entryForTitle(title,img,priceText){
    if(!title)return null;
    var e=byNorm[norm(title)];
    if(e)return e;
    // Partial match (search team name / related titles).
    var n=norm(title);
    var found=null;
    entries.forEach(function(en){
      if(found)return;
      var en2=norm(en.title);
      if(en2.indexOf(n)>-1||n.indexOf(en2)>-1)found=en;
    });
    if(found)return found;
    var teamHit=entries.filter(function(en){return en.team&&en.team.toLowerCase()===title.toLowerCase();});
    if(teamHit.length)return teamHit[0];
    var price=priceText?Number(String(priceText).replace(/[^0-9.]/g,''))||899:899;
    var fb={key:'fallback:'+n,source:'static',title:title,team:title.split(' ')[0],
      price:price,imgFront:img||'',imgBack:img||'',cat:''};
    fb.slug=slugify(title);if(RESERVED[fb.slug])fb.slug+='-jersey';
    extraEntries.push(fb);rebuild();
    return bySlug[fb.slug]||fb;
  }
  /* ---- explicit navigation out of the buying view ----
     Invariant: URL always matches the visible view.
       buy open        -> /<slug>/buy
       section open    -> /<section>
       home            -> /
       bag/search/menu -> same URL as the view underneath (app.js pushes
                          a same-URL overlay entry; Back closes the overlay
                          only and the underlying route stays). */
  var RACK_LABEL_ROUTE={'Season 26-27 Kits':'season','Retro Jerseys':'retro','Full Sleeves':'full-sleeves','International Kits':'international','Clearance Sale':'clearance','Fan Set':'fan-set','Winter Collection':'winter','Cricket':'cricket'};
  var SP_NAV_ROUTE={'season':'season','retro':'retro','full':'full-sleeves','full-sleeves':'full-sleeves','international':'international','clearance':'clearance','fanset':'fan-set','fan-set':'fan-set','winter':'winter','cricket':'cricket'};
  var suppressGuardUntil=0;
  function detailOpen(){
    return !!document.querySelector('.rail-scene.detail-open')||document.body.classList.contains('mob-buy-open');
  }
  function overlayEntry(){
    return !!(history.state&&(history.state.overlay==='menu'||history.state.overlay==='search'||history.state.overlay==='bag'));
  }
  function closeBuyForNav(){
    suppressGuardUntil=Date.now()+900;
    closeDetailQuiet();currentBuySlug=null;hideVeil();closeModals();
  }
  function goSection(route){
    closeBuyForNav();
    var url='/'+route;
    try{
      if(overlayEntry()||location.pathname===url)history.replaceState({pjRoute:route},'',url);
      else history.pushState({pjRoute:route},'',url);
    }catch(e){}
    if(window.__pjOpenRouteNoPush)window.__pjOpenRouteNoPush(route);
    var sec=document.querySelector('section.open');
    if(sec)sec.scrollTop=0;
    window.scrollTo(0,0);
  }
  function goHome(){
    closeBuyForNav();
    closeSectionsInstant();
    try{
      if(overlayEntry()||location.pathname==='/')history.replaceState({pjRoute:null},'','/');
      else history.pushState({pjRoute:null},'','/');
    }catch(e){}
    window.scrollTo(0,0);
  }
  function exitBuyToOrigin(push){
    var entry=currentBuySlug?bySlug[currentBuySlug]:null;
    var from=(history.state&&history.state.pjFrom)||lastFrom;
    var route=(from&&from.route)||(entry?CAT_ROUTE[entry.cat]:null)||null;
    closeBuyForNav();
    if(from&&from.searchOpen&&from.url&&from.url.indexOf('/search')===0){
      try{
        if(push)history.pushState({overlay:'search',pjFilter:from.url},'',from.url);
        else history.replaceState({overlay:'search',pjFilter:from.url},'',from.url);
      }catch(e){}
      var sm2=document.getElementById('findTeamModal');
      var inp2=document.getElementById('teamSearchInput');
      if(sm2){sm2.classList.add('open');if(inp2){inp2.value=from.searchQuery||'';inp2.dispatchEvent(new Event('input',{bubbles:true}));}}
      if(from.searchTeam&&window.__pjSetSearchTeam)window.__pjSetSearchTeam(from.searchTeam);
      return;
    }
    if(route){
      try{
        var dest=(from&&from.url&&from.url.indexOf('/'+route)===0)?from.url:'/'+route;
        if(push)history.pushState({pjRoute:route},'',dest);
        else history.replaceState({pjRoute:route},'',dest);
      }catch(e){}
      if(window.__pjOpenRouteNoPush)window.__pjOpenRouteNoPush(route);
      var sec=document.querySelector('section.open');
      if(sec&&from){
        if(from.team){
          sec.querySelectorAll('.sp-badge-item').forEach(function(b){
            var on=b.dataset.team===from.team;
            b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');
          });
        }
        var qEl=sec.querySelector('input[type="search"]');
        if(qEl&&from.q!=null)qEl.value=from.q;
        if(window.__pjApplySection)window.__pjApplySection(sec);
        sec.scrollTop=from.scrollTop||0;
      }
    }else{
      closeSectionsInstant();
      try{
        if(push)history.pushState({pjRoute:null},'','/');
        else history.replaceState({pjRoute:null},'','/');
      }catch(e){}
      window.scrollTo(0,(from&&from.scrollY)||0);
    }
  }
  // app.js closeDetail() asks before popping history: on a direct buy load
  // there is no in-app entry to pop to, so route to the jersey's section.
  window.__pjHandleDetailClose=function(){
    if(!buySlugFromPath()&&!currentBuySlug)return false;
    if(history.state&&history.state.pjFrom)return false; // history.back() restores origin
    exitBuyToOrigin(true);
    return true;
  };

  document.addEventListener('click',function(e){
    if(!e.target.closest)return;
    var slug=buySlugFromPath();
    var buying=!!slug||detailOpen();
    // Section bar (rack tabs): always route to that section, closing buy.
    var rackTab=e.target.closest('.rack-tab');
    if(rackTab&&RACK_LABEL_ROUTE[rackTab.textContent.trim()]){
      e.preventDefault();e.stopImmediatePropagation();
      goSection(RACK_LABEL_ROUTE[rackTab.textContent.trim()]);
      return;
    }
    // Menu section items: same.
    var spNav=e.target.closest('[data-sp-nav]');
    if(spNav&&SP_NAV_ROUTE[spNav.dataset.spNav]){
      e.preventDefault();e.stopImmediatePropagation();
      goSection(SP_NAV_ROUTE[spNav.dataset.spNav]);
      return;
    }
    // Buying-page Back buttons.
    var backBtn=e.target.closest('#mbpBackBtn,#backToRailBtn');
    if(backBtn&&buying){
      e.preventDefault();e.stopImmediatePropagation();
      if(history.state&&history.state.pjFrom)history.back();
      else exitBuyToOrigin(true);
      return;
    }
    // Logo: home, buying view closed, header restored.
    var logo=e.target.closest('.brand-logo,#pjaBrandLogo');
    if(logo&&buying){
      e.preventDefault();e.stopImmediatePropagation();
      goHome();
      return;
    }
    // Menu league/collection/home jumps from buy: close buy and put the
    // URL home first (replacing the menu overlay entry), then let the
    // original handler select the rack / scroll. Its closeDetail() is a
    // no-op now, so it cannot pop history underneath us.
    if(buying&&e.target.closest('[data-mm-jump-rack],[data-mm-action],#mmLeaguesList .mm-sub-item')){
      var actEl=e.target.closest('[data-mm-action]');
      if(actEl&&actEl.dataset.mmAction==='all'){
        // "All jerseys" opens search over the buy page; URL stays buy.
        closeModals();
        return;
      }
      closeBuyForNav();closeSectionsInstant();
      try{history.replaceState({pjRoute:null},'','/');}catch(err){}
      return;
    }
    if(e.target.closest('.drop-mob-bag-btn,.mbp-rel-quick'))return; // quick-add modals unchanged
    var card=e.target.closest('.sp-card,.drop-card,.mbp-rel-card,.srch-card');
    if(!card)return;
    var entry=null;
    if(card.classList.contains('sp-card'))entry=entryForCard(card);
    else if(card.classList.contains('drop-card')){
      var dn=card.querySelector('.drop-name');
      if(card.classList.contains('is-coming-soon'))return;
      entry=entryForTitle(dn?dn.textContent.trim():'');
    }else if(card.classList.contains('mbp-rel-card')){
      var rn=card.querySelector('.mbp-rel-name');
      var rp=card.querySelector('.mbp-rel-price');
      var ri=card.querySelector('img');
      entry=entryForTitle(rn?rn.textContent.trim():'',ri?ri.src:'',rp?rp.textContent:'');
    }else if(card.classList.contains('srch-card')){
      var sn=card.querySelector('.srch-card-name');
      var sp=card.querySelector('.srch-card-price');
      var si=card.querySelector('img');
      entry=entryForTitle(sn?sn.textContent.trim():'',si?si.src:'',sp?sp.textContent:'');
    }
    if(!entry)return;
    e.preventDefault();e.stopImmediatePropagation();
    navigateToBuy(entry,captureFrom(card));
  },true);
  document.addEventListener('keydown',function(e){
    if(e.key!=='Escape')return;
    if(document.querySelector('#bagModal.open,#mobileMenuModal.open,#findTeamModal.open'))return;
    if(buySlugFromPath()||detailOpen()){
      e.preventDefault();e.stopImmediatePropagation();
      if(history.state&&history.state.pjFrom)history.back();
      else exitBuyToOrigin(true);
    }
  },true);

  /* ---- URL = visible view guard ----
     Buying view can also open without a card click: hero shirt click/tap,
     "Take it down", search jump, related card original handler, kit chip
     switch. Those paths left the URL at / (user video: Bayern buy page at
     localhost:3000, section clicks then swapped jerseys). Watch the
     detail view + title and sync the URL to the jersey actually shown. */
  function detailCandidates(){
    var out=[];
    var t=document.getElementById('tagTeamTitle');
    var k=document.getElementById('tagKitCount');
    var team=t?t.textContent.trim():'';
    var kit=k?k.textContent.replace(/\s*kit\s*$/i,'').trim():'';
    if(team)out.push(team);
    if(kit)out.push(kit);
    if(team&&kit&&kit.toLowerCase().indexOf(team.toLowerCase())!==0)out.push(team+' '+kit);
    if(document.body.classList.contains('mob-buy-open')){
      var mbp=document.getElementById('mbpTitle');
      if(mbp&&mbp.textContent.trim())out.push(mbp.textContent.trim());
    }
    return out;
  }
  function resolveDetailEntry(){
    var cands=detailCandidates();
    var i,e;
    for(i=0;i<cands.length;i++){e=byNorm[norm(cands[i])];if(e)return e;}
    for(i=0;i<cands.length;i++){
      var n=norm(cands[i]);var found=null;
      entries.forEach(function(en){
        if(found)return;
        var en2=norm(displayTitle(en.title,en.team));
        if(en2===n||en2.indexOf(n)===0||n.indexOf(en2)===0)found=en;
      });
      if(found)return found;
    }
    return null;
  }
  var guardTimer=null;
  function syncInvariant(){
    if(transitioning||Date.now()<suppressGuardUntil)return;
    var slug=buySlugFromPath();
    if(detailOpen()){
      var entry=resolveDetailEntry();
      if(!entry)return;
      if(slug&&bySlug[slug]&&canonTeam(bySlug[slug].team)===canonTeam(entry.team)&&
         norm(displayTitle(bySlug[slug].title,bySlug[slug].team))===norm(displayTitle(entry.title,entry.team))){
        currentBuySlug=bySlug[slug].slug;return;
      }
      if(slug===entry.slug){currentBuySlug=entry.slug;return;}
      if(slug&&currentBuySlug===slug){
        // Jersey switched inside the buying view (kit/related bypass):
        // replace, keeping the origin for Back.
        var from=(history.state&&history.state.pjFrom)||lastFrom;
        currentBuySlug=entry.slug;
        try{history.replaceState({overlay:'detail',pjBuy:entry.slug,pjFrom:from},'','/'+entry.slug+'/buy');}catch(e){}
        return;
      }
      if(!slug){
        // Prefer the plain alias slug when the shown title has no version
        // suffix (hero Bayern -> /bayern-munich-26-27-home/buy).
        var plainSlug=entry.slug.replace(/-(player|master)-version$/,'');
        if(plainSlug!==entry.slug&&bySlug[plainSlug]===entry&&
           !/version/i.test(detailCandidates().join(' ')))entry=Object.assign({},entry,{slug:plainSlug});
        // Bypass entry (hero/take-down/search jump): the original code
        // pushed a same-URL overlay entry; replace it with the buy route
        // so Back lands exactly on the origin view.
        var origin=captureFrom(null);
        lastFrom=origin;currentBuySlug=entry.slug;
        var state={overlay:'detail',pjBuy:entry.slug,pjFrom:origin};
        try{
          if(history.state&&history.state.overlay==='detail')history.replaceState(state,'','/'+entry.slug+'/buy');
          else history.pushState(state,'','/'+entry.slug+'/buy');
        }catch(e){}
      }
      return;
    }
    // Buying view closed but buy URL showing section/home: reopen it,
    // unless a navigation just closed it on purpose (suppress window).
    if(slug&&fetchDone&&bySlug[slug]&&currentBuySlug===slug){
      showVeil(bySlug[slug]);openEntry(bySlug[slug]);
    }
  }
  function scheduleGuard(){
    if(guardTimer)return;
    guardTimer=setTimeout(function(){guardTimer=null;syncInvariant();},60);
  }
  if(window.MutationObserver){
    var guardObs=new MutationObserver(scheduleGuard);
    var rail=document.getElementById('railScene');
    if(rail)guardObs.observe(rail,{attributes:true,attributeFilter:['class']});
    guardObs.observe(document.body,{attributes:true,attributeFilter:['class']});
    ['tagTeamTitle','tagKitCount','mbpTitle'].forEach(function(id){
      var el=document.getElementById(id);
      if(el)guardObs.observe(el,{childList:true,characterData:true,subtree:true});
    });
  }
  setInterval(syncInvariant,1200);

  /* ---------------- back / forward ---------------- */
  window.addEventListener('popstate',function(e){
    var bag=document.getElementById('bagModal');
    var menu=document.getElementById('mobileMenuModal');
    var search=document.getElementById('findTeamModal');
    if((bag&&bag.classList.contains('open'))||(menu&&menu.classList.contains('open'))||
       (search&&search.classList.contains('open'))){
      return; // modal on top: app.js closes it, underlying route stays
    }
    if(/\/(team\/|search(\/|$)|admin(\/|$))/.test(location.pathname))return; // filter-routes.js syncs
    var slug=buySlugFromPath();
    if(slug){
      e.stopImmediatePropagation();
      suppressGuardUntil=Date.now()+900;
      var entry=bySlug[slug];
      lastFrom=(history.state&&history.state.pjFrom)||lastFrom;
      currentBuySlug=slug;
      if(entry){showVeil(entry);openEntry(entry);}
      else{
        showVeil(null);
        fetchProducts().then(function(){
          var en=bySlug[slug];
          if(en){showVeil(en);openEntry(en);}
          else showNotFound(slug);
        });
      }
      return;
    }
    if(currentBuySlug||detailOpen()){
      e.stopImmediatePropagation();
      suppressGuardUntil=Date.now()+900;
      var landedRoute=location.pathname.slice(1);
      var from=lastFrom;
      if(SECTION_ROUTES[landedRoute]&&landedRoute!=='admin'&&(!from||from.route!==landedRoute)){
        closeBuyForNav();
        if(window.__pjOpenRouteNoPush)window.__pjOpenRouteNoPush(landedRoute);
        var lsec=document.querySelector('section.open');
        if(lsec)lsec.scrollTop=0;
        return;
      }
      if(location.pathname==='/'&&from&&from.route){
        closeBuyForNav();closeSectionsInstant();window.scrollTo(0,0);
        return;
      }
      // Landing route is the origin section/home: restore it exactly.
      // If we have no recorded origin, trust the landed pathname.
      if(!from||(!from.route&&!from.buySlug)){
        var landed=location.pathname.slice(1);
        if(SECTION_ROUTES[landed]&&landed!=='admin')from={route:landed,scrollTop:0,scrollY:0,team:null,q:''};
        else if(!from)from={route:null,scrollTop:0,scrollY:0,team:null,q:''};
      }
      restoreOrigin(from);
    }
  });

  /* ---------------- initial load ---------------- */
  rebuild();
  var initialSlug=buySlugFromPath();
  if(initialSlug){
    currentBuySlug=initialSlug;
    // Mark the entry so the original closeDetail() history handling and
    // the Back buttons behave; origin is null on a direct load.
    try{
      history.replaceState({overlay:'detail',pjBuy:initialSlug,pjFrom:null},'',location.pathname+location.search);
    }catch(e){}
    var known=bySlug[initialSlug];
    if(known)showVeil(known);
    fetchProducts().then(function(){
      rebuild();
      var entry=bySlug[initialSlug];
      if(entry){showVeil(entry);openEntry(entry);}
      else showNotFound(initialSlug);
    });
  }else{
    fetchProducts();
  }
  setInterval(function(){
    if(window.__pjProducts&&window.__pjProducts!==pjRows&&!fetchDone){pjRows=window.__pjProducts;rebuild();}
    fetchProducts();
  },6000);
  // Showcase items appear once app.js boots; rebuild so home-only items
  // get routes and static cards can match them.
  var bootTries=0;
  var bootTimer=setInterval(function(){
    if(window.__pereiraBuy){rebuild();clearInterval(bootTimer);}
    else if(++bootTries>80)clearInterval(bootTimer);
  },150);

  window.__pjCloseBuyForNav=closeBuyForNav;
  window.__pjBuyRoutes={
    slugify:slugify,
    registry:function(){return entries.slice();},
    resolve:function(slug){return bySlug[slug]||null;},
    refresh:function(rows){if(rows){pjRows=rows;fetchDone=true;}rebuild();checkCurrentRemoved();return entries.slice();},
    navigate:function(slug){var en=bySlug[slug];if(en)navigateToBuy(en,captureFrom(null));return !!en;}
  };
})();
