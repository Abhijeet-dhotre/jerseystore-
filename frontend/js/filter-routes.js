(function(){
  /* Filter / search / admin routes (user-requested 2027-01-02).
     Loaded right after buy-routes.js, BEFORE the inline scripts, so its
     capture/popstate listeners run before inline-45's router; all DOM
     work is deferred/polling until the original scripts have booted.
     Route scheme:
       /<section>/team/<team-slug>   section team filter (badge click)
       /<section>?q=<query>          section typing search (replaceState)
       /search[?q=][&league=]        search open / typing / league pill
       /search/team/<team-slug>[?q=] search team-logo filter (+ typing)
       /admin, /admin/clients|orders|needs-action|payments|products
       /admin/products?team=<slug>&q=<query>  admin product search
     Pseudo-teams (UCL/La/EPL/FIFA/CWC badge add-ons) have no sidebar
     badge by design, but DO get filter routes (/season/team/ucl etc.)
     so every product is reachable by a filter route; they also appear
     in the search/admin team pickers as text chips.
     Unknown team slug: section/search opens unfiltered with a notice,
     never a crash or homepage flash. Typing never spams history:
     replaceState (debounced) while typing, one pushState on Enter. */
  var SECTIONS={season:'seasonPreview',retro:'retroPreview','full-sleeves':'fullPreview',international:'intlPreview',clearance:'clearancePreview','fan-set':'fansetPreview',winter:'winterPreview',cricket:'cricketPreview'};
  var SEC_OF_ID={};Object.keys(SECTIONS).forEach(function(r){SEC_OF_ID[SECTIONS[r]]=r;});
  var ADMIN_TABS={clients:'clients',orders:'orders','needs-action':'action',payments:'payments',products:'products'};
  var TAB_SLUG={clients:'clients',orders:'orders',action:'needs-action',payments:'payments',products:'products'};
  var ALIAS={'ARS':'Arsenal','BAYM':'Bayern Munich','BRAZ':'Brazil','NCA':'Newcastle United','AJA':'Ajax','BOR':'Dortmund','Borussia Dortmund':'Dortmund','Man Utd':'Man United','Bayern':'Bayern Munich','Paris Saint-Germain':'PSG','Sporting CP':'Sporting'};
  var DISPLAY={'Dortmund':'Borussia Dortmund','Sporting':'Sporting CP','La':'La Liga','UCL':'UCL Badges','EPL':'EPL','FIFA':'FIFA','CWC':'CWC'};
  var PSEUDO={'UCL':1,'La':1,'EPL':1,'FIFA':1,'CWC':1};
  var LOGOS={'AC Milan':'/images/logo__ac-milan__crest.svg','Al Nassr':'/images/logo__al-nassr__crest.svg','Arsenal':'/images/logo__arsenal__crest.svg','Atletico Madrid':'/images/logo__atletico-madrid__crest.svg','Barcelona':'/images/logo__barcelona__crest.svg','Bayern Munich':'/images/logo__bayern__crest.svg','Chelsea':'/images/logo__chelsea__crest.svg','Inter Miami':'/images/logo__inter-miami__crest.svg','Inter':'/images/logo__inter__crest.svg','Juventus':'/images/logo__juventus__crest.svg','Liverpool':'/images/logo__liverpool__crest.svg','Man City':'/images/logo__man-city__crest.svg','Man United':'/images/logo__man-utd__crest.svg','PSG':'/images/logo__psg__crest.svg','Real Madrid':'/images/logo__real-madrid__crest.svg','Como 1907':'/images/logo__como-1907__crest.png','Newcastle United':'/images/logo__newcastle-united__crest.png','Ajax':'/images/logo__ajax__crest.png','Dortmund':'/images/logo__dortmund__crest.png','Everton':'/images/logo__everton__crest.png','Napoli':'/images/logo__napoli__crest.png','AS Roma':'/images/logo__as-roma__crest.png','Aston Villa':'/images/logo__aston-villa__crest.png','Argentina':'/images/nation-logo__argentina__crest.png','Belgium':'/images/nation-logo__belgium__crest.png','Brazil':'/images/nation-logo__brazil__crest.png','Croatia':'/images/nation-logo__croatia__crest.png','England':'/images/nation-logo__england__crest.png','France':'/images/nation-logo__france__crest.png','Germany':'/images/nation-logo__germany__crest.png','Netherlands':'/images/nation-logo__netherlands__crest.png','Japan':'/images/nation-logo__japan__crest.png','Mexico':'/images/nation-logo__mexico__crest.png','Portugal':'/images/nation-logo__portugal__crest.png','Spain':'/images/nation-logo__spain__crest.png','Croatia ':'/images/nation-logo__croatia__crest.png','Morocco':'/images/nation-logo__morocco__crest.png','South Korea':'/images/nation-logo__south-korea__crest.png','Uruguay':'/images/nation-logo__uruguay__crest.png','USA':'/images/nation-logo__usa__crest.png','India':'/images/nation-logo__india__crest.png'};
  var KNOWN=['AC Milan','Al Nassr','Arsenal','AS Roma','Aston Villa','Atletico Madrid','Barcelona','Bayern Munich','Chelsea','Como 1907','Dortmund','Everton','Inter','Inter Miami','Juventus','Liverpool','Man City','Man United','Napoli','PSG','Real Madrid','Sporting','Ajax','Newcastle United','Argentina','Belgium','Brazil','Croatia','England','France','Germany','Japan','Mexico','Morocco','Netherlands','Portugal','South Korea','Spain','Uruguay','USA','India','UCL','La','EPL','FIFA','CWC'];
  function canon(t){t=(t||'').trim();return ALIAS[t]||t;}
  function slugify(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');}
  function teamSlug(team){return slugify(DISPLAY[team]||team);}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  window.__pjTeamLogos=LOGOS;window.__pjTeamSlug=teamSlug;window.__pjTeamDisplay=DISPLAY;
  if(!window.__pjCanonTeam)window.__pjCanonTeam=canon;

  /* slug -> canonical team, from known list + live badges/products */
  function slugMap(){
    var m={};
    function add(team){team=canon(team);if(!team)return;m[slugify(team)]=team;m[teamSlug(team)]=team;}
    KNOWN.forEach(add);
    document.querySelectorAll('.sp-badge-item[data-team]').forEach(function(b){add(b.dataset.team);});
    document.querySelectorAll('.sp-card[data-team]').forEach(function(c){add(c.dataset.team);});
    (window.__pjProducts||[]).forEach(function(p){add(p.team);});
    m['la-liga']='La';m['man-utd']='Man United';m['bayern']='Bayern Munich';m['sporting-cp']='Sporting';
    return m;
  }
  function teamFromSlug(slug){return slugMap()[slug]||null;}

  function parse(){
    var p=location.pathname.replace(/\/+$/,'')||'/';
    var q=new URLSearchParams(location.search);
    var m;
    if(m=p.match(/^\/([a-z-]+)\/team\/([a-z0-9-]+)$/)){if(SECTIONS[m[1]])return{kind:'team',section:m[1],slug:m[2],q:q.get('q')||''};}
    if(m=p.match(/^\/search\/team\/([a-z0-9-]+)$/))return{kind:'search',slug:m[1],q:q.get('q')||'',league:q.get('league')||''};
    if(p==='/search')return{kind:'search',slug:null,q:q.get('q')||'',league:q.get('league')||''};
    if(m=p.match(/^\/admin\/([a-z-]+)$/)){if(ADMIN_TABS[m[1]])return{kind:'admin',tab:ADMIN_TABS[m[1]],tabSlug:m[1],q:q.get('q')||'',teamSlug:q.get('team')||''};return{kind:'admin-unknown',tabSlug:m[1]};}
    if(p==='/admin')return{kind:'admin',tab:'clients',tabSlug:null,q:'',teamSlug:''};
    if(SECTIONS[p.slice(1)])return{kind:'section',section:p.slice(1),q:q.get('q')||''};
    return{kind:p==='/'?'home':'other',q:q.get('q')||''};
  }
  window.__pjParseFilterRoute=parse;

  function push(url,state){try{history.pushState(state||{pjFilter:url},'',url);}catch(e){}}
  function replace(url,state){try{history.replaceState(state||{pjFilter:url},'',url);}catch(e){}}
  function qs(params){
    var u=new URLSearchParams();
    Object.keys(params).forEach(function(k){if(params[k])u.set(k,params[k]);});
    var s=u.toString();return s?'?'+s:'';
  }

  /* ---------------- section team filter ---------------- */
  var customFilter=null; // {section,team} pseudo/route-only filter
  function notice(sec,msg){
    var old=sec.querySelector('.pj-route-notice');if(old)old.remove();
    if(!msg)return;
    var d=document.createElement('div');d.className='pj-route-notice';
    d.style.cssText='margin:10px 16px;padding:10px 14px;border-radius:12px;background:#fff3cd;color:#664d03;font-size:14px;font-weight:600';
    d.textContent=msg;
    var grid=sec.querySelector('.sp-grid');
    if(grid&&grid.parentNode)grid.parentNode.insertBefore(d,grid);
  }
  function applyCustom(sec,team){
    var grid=sec.querySelector('.sp-grid');if(!grid)return 0;
    var qEl=sec.querySelector('input[type="search"]');
    var q=qEl?qEl.value.trim().toLowerCase():'';
    var n=0;
    grid.querySelectorAll('.sp-card').forEach(function(card){
      var show=canon(card.dataset.team)===team&&(!q||(card.dataset.name||'').toLowerCase().indexOf(q)>-1);
      card.hidden=!show;card.style.display=show?'':'none';if(show)n++;
    });
    var cnt=sec.querySelector('.sp-top span');if(cnt)cnt.textContent=n+' products';
    return n;
  }
  function clearSectionFilter(sec){
    customFilter=null;notice(sec,null);
    sec.querySelectorAll('.sp-badge-item.on').forEach(function(b){b.classList.remove('on');b.setAttribute('aria-pressed','false');});
    if(window.__pjApplySection)window.__pjApplySection(sec);
  }
  function applyTeamFilter(section,slug,q){
    var sec=document.getElementById(SECTIONS[section]);if(!sec)return;
    var team=teamFromSlug(slug);
    var tries=0;
    (function attempt(){
      var qEl=sec.querySelector('input[type="search"]');
      if(qEl&&q!=null&&qEl.value!==q)qEl.value=q;
      if(!team){
        if(window.__pjProductsLoaded||++tries>40){
          clearSectionFilter(sec);
          notice(sec,'Team "'+slug.replace(/-/g,' ')+'" not found — showing all jerseys in this section.');
          return;
        }
        setTimeout(attempt,250);return;
      }
      var badge=null;
      sec.querySelectorAll('.sp-badge-item').forEach(function(b){if(canon(b.dataset.team)===team)badge=b;});
      if(badge){
        customFilter=null;notice(sec,null);
        sec.querySelectorAll('.sp-badge-item').forEach(function(b){
          var on=b===badge;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');
        });
        if(window.__pjApplySection)window.__pjApplySection(sec);
        return;
      }
      var hasCards=false;
      sec.querySelectorAll('.sp-card').forEach(function(c){if(canon(c.dataset.team)===team)hasCards=true;});
      if(hasCards||PSEUDO[team]){
        /* route-only filter (pseudo add-ons / team with cards, no badge) */
        sec.querySelectorAll('.sp-badge-item.on').forEach(function(b){b.classList.remove('on');b.setAttribute('aria-pressed','false');});
        customFilter={section:section,team:team};
        notice(sec,'Showing '+(DISPLAY[team]||team)+' — tap the section name or Back to clear this filter.');
        applyCustom(sec,team);
        if(!window.__pjProductsLoaded&&++tries<=40)setTimeout(attempt,250);
        return;
      }
      if(window.__pjProductsLoaded||++tries>40){
        clearSectionFilter(sec);
        notice(sec,(DISPLAY[team]||team)+' has no jerseys in this section — showing all jerseys.');
        return;
      }
      setTimeout(attempt,250);
    })();
  }
  /* keep route-only filter applied across badge rebuilds/polling */
  setInterval(function(){
    if(!customFilter)return;
    var r=parse();
    if(r.kind!=='team'||r.section!==customFilter.section){customFilter=null;return;}
    var sec=document.getElementById(SECTIONS[customFilter.section]);
    if(sec&&sec.classList.contains('open'))applyCustom(sec,customFilter.team);
  },700);

  function openSectionRoute(section,slug,q){
    var tries=0;
    (function attempt(){
      if(window.__pjOpenRouteNoPush){
        window.__pjOpenRouteNoPush(section);
        if(slug)applyTeamFilter(section,slug,q);
        else{
          var sec=document.getElementById(SECTIONS[section]);
          if(sec){clearSectionFilter(sec);
            var qEl=sec.querySelector('input[type="search"]');
            if(qEl){qEl.value=q||'';if(window.__pjApplySection)window.__pjApplySection(sec);}}
        }
        return;
      }
      if(++tries<=60)setTimeout(attempt,200);
    })();
  }

  /* badge click -> route (bubble: inline-39 toggle already ran) */
  var homeBadgeUntil=0;
  document.addEventListener('click',function(e){
    if(e.target.closest&&e.target.closest('#badgeRow .badge-item'))homeBadgeUntil=Date.now()+800;
  },true);
  document.addEventListener('click',function(e){
    if(!e.target.closest)return;
    var badge=e.target.closest('.sp-badge-item');
    if(!badge)return;
    var sec=badge.closest('section');if(!sec)return;
    var section=SEC_OF_ID[sec.id];if(!section)return;
    var qEl=sec.querySelector('input[type="search"]');
    var q=qEl?qEl.value.trim():'';
    customFilter=null;notice(sec,null);
    var active=sec.querySelector('.sp-badge-item.on');
    var url=active?('/'+section+'/team/'+teamSlug(canon(active.dataset.team))+qs({q:q}))
                   :('/'+section+qs({q:q}));
    if(location.pathname+location.search===url)return;
    /* home badge row: section opener just pushed /<section> this tick;
       replace it so Back goes home, not to unfiltered section */
    if(Date.now()<homeBadgeUntil)replace(url);else push(url);
  });
  /* section typing search -> ?q= replaceState, Enter pushes once */
  var secTypeTimer=null;
  document.addEventListener('input',function(e){
    var input=e.target;
    if(!input.matches||!input.matches('section input[type="search"]'))return;
    var sec=input.closest('section');var section=sec&&SEC_OF_ID[sec.id];if(!section)return;
    clearTimeout(secTypeTimer);
    secTypeTimer=setTimeout(function(){
      var r=parse();if(r.kind!=='team'&&r.kind!=='section')return;
      var base=r.kind==='team'?('/'+section+'/team/'+r.slug):('/'+section);
      replace(base+qs({q:input.value.trim()}));
    },300);
  });
  document.addEventListener('keydown',function(e){
    if(e.key!=='Enter')return;
    var input=e.target;
    if(input&&input.matches&&input.matches('section input[type="search"],#teamSearchInput')){
      var url=location.pathname+location.search;
      if(!history.state||history.state.pjEnterUrl!==url)push(url,{pjFilter:url,pjEnterUrl:url});
    }
  });

  /* ---------------- search routes ---------------- */
  var searchOrigin='/';
  var searchTeam=null; // canonical
  window.__pjSearchState=function(){return{team:searchTeam,origin:searchOrigin};};
  window.__pjSetSearchTeam=function(team){
    searchTeam=team?canon(team):null;
    var row=document.getElementById('pjSearchTeams');if(row)row.dataset.sig='';
    buildSearchPicker();
    if(searchTeam)renderSearchTeamResults();
  };
  function searchUrl(){
    var input=document.getElementById('teamSearchInput');
    var q=input?input.value.trim():'';
    var pill=document.querySelector('#srchLeaguePills .srch-pill.active');
    var league=pill&&pill.textContent.trim()!=='All'?slugify(pill.textContent.trim()):'';
    return (searchTeam?'/search/team/'+teamSlug(searchTeam):'/search')+qs({q:q,league:league});
  }
  function presentTeams(){
    var counts={};
    document.querySelectorAll('.sp-card[data-team]').forEach(function(c){
      var t=canon(c.dataset.team);if(t)counts[t]=(counts[t]||0)+1;
    });
    (window.__pjProducts||[]).forEach(function(p){var t=canon(p.team);if(t&&!counts[t])counts[t]=1;});
    return counts;
  }
  function buildSearchPicker(){
    var modal=document.getElementById('findTeamModal');if(!modal)return;
    var row=document.getElementById('pjSearchTeams');
    if(!row){
      row=document.createElement('div');row.id='pjSearchTeams';
      row.style.cssText='display:flex;gap:8px;overflow-x:auto;padding:8px 16px 4px;scrollbar-width:none';
      var pills=document.getElementById('srchLeaguePills');
      if(pills&&pills.parentNode)pills.parentNode.insertBefore(row,pills.nextSibling);
      else modal.appendChild(row);
    }
    var counts=presentTeams();
    var sig=Object.keys(counts).sort().join('|')+'#'+(searchTeam||'');
    if(row.dataset.sig===sig)return;
    row.dataset.sig=sig;
    row.innerHTML='';
    Object.keys(counts).sort(function(a,b){return (DISPLAY[a]||a).localeCompare(DISPLAY[b]||b);}).forEach(function(team){
      var b=document.createElement('button');b.type='button';
      b.dataset.pjSearchTeam=team;
      var on=searchTeam===team;
      b.setAttribute('aria-pressed',on?'true':'false');
      b.title=(DISPLAY[team]||team)+' ('+counts[team]+')';
      b.style.cssText='flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:2px;width:58px;padding:6px 2px;border-radius:14px;border:2px solid '+(on?'#111':'transparent')+';background:'+(on?'rgba(0,0,0,.06)':'transparent')+';cursor:pointer';
      b.innerHTML=(LOGOS[team]
        ?'<img src="'+LOGOS[team]+'" alt="" style="width:34px;height:34px;object-fit:contain">'
        :'<span style="width:34px;height:34px;border-radius:50%;background:#eee;display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:800;text-align:center;padding:2px">'+esc((DISPLAY[team]||team).toUpperCase())+'</span>')
        +'<span style="font-size:10px;font-weight:700;line-height:1.1;text-align:center">'+esc(DISPLAY[team]||team)+'</span>';
      b.addEventListener('click',function(){
        searchTeam=on?null:team;
        row.dataset.sig='';
        buildSearchPicker();
        push(searchUrl(),{overlay:'search',pjFilter:searchUrl()});
        renderSearchTeamResults();
      });
      row.appendChild(b);
    });
  }
  function teamProducts(team){
    var out=[],seen={};
    (window.__pjProducts||[]).forEach(function(p){
      if(canon(p.team)!==team)return;
      if(seen[p.title])return;seen[p.title]=1;
      out.push({title:p.title,img:p.img_front_url,price:p.fan_price||899,team:team});
    });
    document.querySelectorAll('.sp-card').forEach(function(c){
      if(canon(c.dataset.team)!==team)return;
      var title=c.dataset.name||'';
      if(!title||seen[title])return;seen[title]=1;
      var img=c.querySelector('img');
      out.push({title:title,img:img?img.getAttribute('src'):'',price:899,team:team});
    });
    return out;
  }
  var renderingTeam=false;
  function renderSearchTeamResults(){
    if(!searchTeam)return;
    var box=document.getElementById('teamSearchResults');if(!box)return;
    var input=document.getElementById('teamSearchInput');
    var q=input?input.value.trim().toLowerCase():'';
    var items=teamProducts(searchTeam).filter(function(p){
      return !q||p.title.toLowerCase().indexOf(q)>-1||searchTeam.toLowerCase().indexOf(q)>-1;
    });
    renderingTeam=true;
    box.style.display='grid';
    box.innerHTML=items.length?items.map(function(p){
      return '<button type="button" class="srch-card" data-pj-title="'+esc(p.title)+'">'
        +'<div class="srch-card-img-box"><img src="'+esc(p.img)+'" alt="'+esc(p.title)+'" loading="lazy"></div>'
        +'<div class="srch-card-info"><div class="srch-card-name">'+esc(p.title)+'</div>'
        +'<div class="srch-card-sub"><span>'+esc(DISPLAY[searchTeam]||searchTeam)+'</span>'
        +'<span class="srch-card-price">\u20B9'+Number(p.price).toLocaleString('en-IN')+'</span></div></div></button>';
    }).join('')
      :'<div class="srch-empty"><h4>No jerseys found</h4><p>Try clearing the search text or team filter.</p></div>';
    var cnt=document.getElementById('srchResultCount');
    if(cnt)cnt.textContent=items.length+(items.length===1?' jersey':' jerseys');
    box.querySelectorAll('[data-pj-title]').forEach(function(card){
      card.addEventListener('click',function(){
        var title=card.dataset.pjTitle;
        var modal=document.getElementById('findTeamModal');
        if(modal)modal.classList.remove('open');
        if(window.__pjBuyRoutes){
          var slug=window.__pjBuyRoutes.slugify(title);
          if(window.__pjBuyRoutes.navigate(slug))return;
        }
        if(window.__pereiraBuy&&window.__pereiraBuy.open2D){
          var p=teamProducts(searchTeam).filter(function(x){return x.title===title;})[0];
          window.__pereiraBuy.open2D(title,p?p.img:'');
        }
      });
    });
    setTimeout(function(){renderingTeam=false;},50);
  }
  /* app.js re-renders results on typing; re-apply team filter after it */
  function watchSearchResults(){
    var box=document.getElementById('teamSearchResults');
    if(!box||box.dataset.pjWatched)return;
    box.dataset.pjWatched='1';
    new MutationObserver(function(){
      if(searchTeam&&!renderingTeam)setTimeout(renderSearchTeamResults,30);
    }).observe(box,{childList:true});
  }
  function openSearchRoute(r,opts){
    opts=opts||{};
    var tries=0;
    (function attempt(){
      var modal=document.getElementById('findTeamModal');
      var input=document.getElementById('teamSearchInput');
      if(!modal||!input||!window.PereiraApp){
        if(++tries<=60)setTimeout(attempt,200);
        return;
      }
      searchTeam=r.slug?teamFromSlug(r.slug):null;
      if(r.slug&&!searchTeam){
        /* unknown team: open unfiltered, say so in count line */
        setTimeout(function(){var c=document.getElementById('srchResultCount');if(c)c.textContent='Team not found — showing all jerseys';},600);
      }
      modal.classList.add('open');
      buildSearchPicker();watchSearchResults();
      if(input.value!==(r.q||''))input.value=r.q||'';
      input.dispatchEvent(new Event('input',{bubbles:true}));
      if(r.league){
        document.querySelectorAll('#srchLeaguePills .srch-pill').forEach(function(pill){
          if(slugify(pill.textContent.trim())===r.league&&!pill.classList.contains('active'))pill.click();
        });
      }
      if(searchTeam)setTimeout(renderSearchTeamResults,80);
      if(opts.focus!==false)setTimeout(function(){input.focus();},100);
    })();
  }
  /* opening search from home/section/buy: convert app.js same-URL
     overlay entry into the /search route entry (no extra history) */
  document.addEventListener('click',function(e){
    if(!e.target.closest)return;
    if(e.target.closest('#findTeamBtn,#openSearchBtn')){
      var origin=location.pathname+location.search;
      setTimeout(function(){
        var modal=document.getElementById('findTeamModal');
        if(!modal||!modal.classList.contains('open'))return;
        searchOrigin=origin;searchTeam=null;
        buildSearchPicker();watchSearchResults();
        replace('/search',{overlay:'search',pjFilter:'/search',pjSearchOrigin:origin});
      },60);
    }
    var quick=e.target.closest('[data-srch-quick]');
    if(quick)setTimeout(function(){if(parse().kind==='search')replace(searchUrl(),{overlay:'search',pjFilter:searchUrl()});},60);
    var pill=e.target.closest('#srchLeaguePills .srch-pill');
    if(pill)setTimeout(function(){if(parse().kind==='search')replace(searchUrl(),{overlay:'search',pjFilter:searchUrl()});},60);
    if(e.target.closest('#srchClearBtn'))setTimeout(function(){
      if(parse().kind==='search')replace(searchUrl(),{overlay:'search',pjFilter:searchUrl()});
      if(searchTeam)renderSearchTeamResults();
    },60);
    /* closing search on a direct /search load: go home (no entry to pop) */
    var close=e.target.closest('[data-close-modal="findTeamModal"]')||e.target.id==='findTeamModal';
    if(close&&parse().kind==='search'&&history.state&&history.state.pjSearchDirect){
      setTimeout(function(){push(searchOrigin||'/');},60);
    }
  });
  var searchTypeTimer=null;
  document.addEventListener('input',function(e){
    if(e.target.id!=='teamSearchInput')return;
    clearTimeout(searchTypeTimer);
    searchTypeTimer=setTimeout(function(){
      if(parse().kind!=='search')return;
      replace(searchUrl(),{overlay:'search',pjFilter:searchUrl(),pjSearchDirect:!!(history.state&&history.state.pjSearchDirect)});
    },300);
  });

  /* ---------------- admin routes ---------------- */
  function adminModalOpen(){var m=document.getElementById('pjAdminModal');return !!(m&&m.classList.contains('open'));}
  function setAdminTab(tab){
    var tries=0;
    (function attempt(){
      if(window.PereiraAdmin&&window.PereiraAdmin.setTab){window.PereiraAdmin.setTab(tab);return;}
      if(++tries<=40)setTimeout(attempt,250);
    })();
  }
  function openAdminRoute(r){
    var tries=0;
    (function attempt(){
      var auth=window.PereiraAuth;
      if(!auth||!auth.openAccount){
        if(++tries<=60)setTimeout(attempt,250);
        return;
      }
      if(!adminModalOpen())auth.openAccount();
      /* logged out -> login modal; client -> account modal (unchanged).
         Only when admin modal actually opens do we select the tab, so
         no admin data is shown to logged-out/client users. Poll covers
         the login-then-admin path. */
      var polls=0;
      var t=setInterval(function(){
        polls++;
        if(adminModalOpen()){clearInterval(t);setAdminTab(r.tab);}
        else if(polls>80)clearInterval(t);
      },300);
    })();
  }
  document.addEventListener('click',function(e){
    if(!e.target.closest)return;
    var tabBtn=e.target.closest('[data-pja-tab]');
    if(tabBtn&&TAB_SLUG[tabBtn.dataset.pjaTab]){
      var url='/admin/'+TAB_SLUG[tabBtn.dataset.pjaTab];
      if(location.pathname!==url)push(url);
      return;
    }
    if(e.target.closest('#pjaAlertBtn')){
      if(location.pathname!=='/admin/needs-action')push('/admin/needs-action');
      return;
    }
    if(e.target.closest('#openAuthBtn,#mmUnifiedAuthBtn')){
      setTimeout(function(){
        if(adminModalOpen()&&parse().kind!=='admin')push('/admin');
      },400);
      return;
    }
    var closeAdmin=e.target.closest('#pjAdminCloseBtn')||e.target.id==='pjAdminModal';
    if(closeAdmin&&parse().kind==='admin'){
      setTimeout(function(){if(!adminModalOpen())push('/');},60);
    }
  });

  /* ---------------- popstate / initial ---------------- */
  window.addEventListener('popstate',function(e){
    var r=parse();
    if(r.kind==='team'||r.kind==='search'||r.kind==='admin'||r.kind==='admin-unknown'){
      e.stopImmediatePropagation();
      if(window.__pjCloseBuyForNav)window.__pjCloseBuyForNav();
      if(r.kind==='team'){closeSearchModal();openSectionRoute(r.section,r.slug,r.q);}
      else if(r.kind==='search'){openSearchRoute(r,{focus:false});}
      else if(r.kind==='admin'){closeSearchModal();openAdminRoute(r);}
      else{ /* unknown admin tab: default clients */
        replace('/admin');openAdminRoute({kind:'admin',tab:'clients'});
      }
      return;
    }
    /* landing home/section: close search/admin overlays we opened */
    if(r.kind==='home'||r.kind==='section'){
      closeSearchModal();
      if(adminModalOpen()){
        var m=document.getElementById('pjAdminModal');m.classList.remove('open');
        document.body.classList.remove('pj-modal-open');
      }
      if(r.kind==='section'&&!document.querySelector('.rail-scene.detail-open')){
        /* clear team filter when landing on plain section route */
        var sec=document.getElementById(SECTIONS[r.section]);
        if(sec&&sec.classList.contains('open')){
          clearSectionFilter(sec);
          var qEl=sec.querySelector('input[type="search"]');
          if(qEl){qEl.value=r.q||'';if(window.__pjApplySection)window.__pjApplySection(sec);}
        }
      }
    }
  });
  function closeSearchModal(){
    var m=document.getElementById('findTeamModal');
    if(m)m.classList.remove('open');
    searchTeam=null;
  }
  window.__pjCloseSearchModal=closeSearchModal;

  var initial=parse();
  if(initial.kind==='section'&&initial.q){
    openSectionRoute(initial.section,null,initial.q);
  }else if(initial.kind==='team'){
    openSectionRoute(initial.section,initial.slug,initial.q);
  }else if(initial.kind==='search'){
    searchOrigin='/';
    replace(location.pathname+location.search,{overlay:'search',pjSearchDirect:true,pjFilter:location.pathname});
    openSearchRoute(initial);
  }else if(initial.kind==='admin'){
    /* original-site.tsx also opens account modal for /admin*; tab
       selection + login-then-admin polling happens here */
    openAdminRoute(initial);
  }else if(initial.kind==='admin-unknown'){
    replace('/admin');
    openAdminRoute({kind:'admin',tab:'clients'});
  }
  /* picker stays fresh as products load */
  setInterval(function(){
    var m=document.getElementById('findTeamModal');
    if(m&&m.classList.contains('open'))buildSearchPicker();
  },3000);
})();
