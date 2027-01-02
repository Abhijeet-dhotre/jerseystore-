(function(){
/* Dynamic team badges + section categorization (user-requested change
   2027-01-02, beyond the one-to-one conversion).
   - Season 26/27 = clubs only; International = national teams only;
     Retro / Full-sleeves / Winter / Clearance / Fan-set / Cricket =
     combined (admin category unchanged).
   - A national-team product admin-filed under Season is shown in
     International and vice versa for clubs, so no product is lost when
     the admin category and the team type disagree.
   - Sidebar badges are rebuilt from the cards actually in each section
     (Supabase products + static cards): a badge exists only if >=1
     jersey of that team is in that section, coloured/available only
     then. Admin add/remove therefore updates badges with no code change.
   - League/competition pseudo-teams (UCL, La, EPL, FIFA, CWC - badge
     add-on products, not teams) get no team badge; their cards stay in
     the grid, reachable unfiltered/search.
   - Team codes identified from jersey images (2027-01-02): NCA =
     Newcastle United, AJA = Ajax, BOR = Borussia Dortmund (canonical
     team "Dortmund", so the existing Dortmund crest template/logo is
     used for its badge; label shows the full name). Other
     unclassifiable codes are NOT guessed: they stay in their admin
     section with their own badge until renamed in admin. */
var NATIONS=['Argentina','Belgium','Brazil','Croatia','England','France','Germany','Japan','Mexico','Morocco','Netherlands','Portugal','South Korea','Spain','Uruguay','USA','Italy','India','Australia','Canada','Chile','Colombia','Denmark','Ecuador','Egypt','Ghana','Iran','Ireland','Nigeria','Norway','Paraguay','Peru','Poland','Qatar','Scotland','Senegal','Serbia','Sweden','Switzerland','Turkey','Ukraine','Wales','Algeria','Austria','Cameroon','Costa Rica','Czechia','Finland','Greece','Hungary','Iceland','Jamaica','Kenya','New Zealand','Panama','Romania','Russia','Saudi Arabia','Slovakia','South Africa','Tunisia','Venezuela'];
var CLUBS=['AC Milan','Al Nassr','Arsenal','AS Roma','Aston Villa','Atletico Madrid','Barcelona','Bayern Munich','Chelsea','Como 1907','Dortmund','Everton','Inter','Inter Miami','Juventus','Liverpool','Man City','Man United','Napoli','PSG','Real Madrid','Sporting','Ajax','Boca Juniors','Celtic','Newcastle United','Tottenham','Venezia','West Ham','Leeds United','Brighton','Fulham','Wolves','Crystal Palace','Brentford','Nottingham Forest','Leicester City','Southampton','Sevilla','Valencia','Villarreal','Real Betis','Athletic Bilbao','Real Sociedad','Lazio','Fiorentina','Atalanta','Bologna','Torino','Udinese','Marseille','Monaco','Lille','Lyon','RB Leipzig','Leverkusen','Stuttgart','Frankfurt','Porto','Benfica','Sporting CP','Galatasaray','Fenerbahce','Besiktas','Al Hilal','Al Ittihad','LA Galaxy','Rangers'];
var ALIAS={'ARS':'Arsenal','BAYM':'Bayern Munich','BRAZ':'Brazil','NCA':'Newcastle United','AJA':'Ajax','BOR':'Dortmund','Borussia Dortmund':'Dortmund','Man Utd':'Man United','Bayern':'Bayern Munich','Paris Saint-Germain':'PSG'};
var DISPLAY={'Dortmund':'Borussia Dortmund'};
/* Logos supplied by user 2027-01-02 (optimized PNGs in public/images).
   Teams here always render the real crest, never a text circle; this
   also overrides text-only templates (Como 1907/Aston Villa) and the
   old Dortmund SVG template (supplied Dortmund PNG is used). */
var LOGOS={'Como 1907':'/images/logo__como-1907__crest.png','Newcastle United':'/images/logo__newcastle-united__crest.png','Ajax':'/images/logo__ajax__crest.png','Dortmund':'/images/logo__dortmund__crest.png','Everton':'/images/logo__everton__crest.png','Napoli':'/images/logo__napoli__crest.png','AS Roma':'/images/logo__as-roma__crest.png','Aston Villa':'/images/logo__aston-villa__crest.png','India':'/images/nation-logo__india__crest.png'};
function ensureLogo(b,team){
  if(!LOGOS[team])return;
  var circle=b.querySelector('.sp-badge-circle');
  if(!circle){circle=document.createElement('span');circle.className='sp-badge-circle';b.insertBefore(circle,b.firstChild);}
  var img=circle.querySelector('img.sp-badge-logo');
  if(!img){circle.innerHTML='';img=document.createElement('img');img.className='sp-badge-logo';circle.appendChild(img);}
  if(img.getAttribute('src')!==LOGOS[team])img.src=LOGOS[team];
  img.alt=(DISPLAY[team]||team)+' logo';
}
var PSEUDO={'UCL':1,'La':1,'EPL':1,'FIFA':1,'CWC':1};
function canon(t){t=(t||'').trim();return ALIAS[t]||t;}
function classify(t){t=canon(t);if(PSEUDO[t])return 'pseudo';if(NATIONS.indexOf(t)>-1)return 'nation';if(CLUBS.indexOf(t)>-1)return 'club';return 'unclassified';}
function targetCat(cat,team){
  var c=classify(team);
  if(cat==='season-26-27'&&c==='nation')return 'international';
  if(cat==='international'&&c==='club')return 'season-26-27';
  return cat;
}
window.__pjCanonTeam=canon;
window.__pjClassifyTeam=classify;
window.__pjTargetCat=targetCat;
window.__pjIsPseudoTeam=function(t){return !!PSEUDO[canon(t)];};
var SECTIONS=[
 {id:'seasonPreview',cat:'season-26-27'},{id:'intlPreview',cat:'international'},
 {id:'retroPreview',cat:'retro'},{id:'fullPreview',cat:'full-sleeves'},
 {id:'clearancePreview',cat:'clearance'},{id:'fansetPreview',cat:'fan-set'},
 {id:'winterPreview',cat:'winter-collection'},{id:'cricketPreview',cat:'cricket'}
];
function secEl(id){return document.getElementById(id);}
function gridOf(sec){return sec?sec.querySelector('.sp-grid'):null;}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
var templates={},templateOrder=[];
document.querySelectorAll('.sp-badge-item[data-team]').forEach(function(el){
  el.dataset.pjBound='1';
  var t=canon(el.dataset.team);
  if(!templates[t]){templates[t]=el.cloneNode(true);templateOrder.push(t);}
});
function applySection(sec){
  var grid=gridOf(sec);if(!grid)return;
  var active=sec.querySelector('.sp-badge-item.on');
  var team=active?active.dataset.team:null;
  var qEl=sec.querySelector('input[type="search"]');
  var q=qEl?qEl.value.trim().toLowerCase():'';
  var n=0;
  grid.querySelectorAll('.sp-card').forEach(function(card){
    var show=(!team||card.dataset.team===team)&&(!q||(card.dataset.name||'').toLowerCase().indexOf(q)>-1||(card.dataset.team||'').toLowerCase().indexOf(q)>-1);
    card.hidden=!show;card.style.display=show?'':'none';if(show)n++;
  });
  var cnt=sec.querySelector('.sp-top span');if(cnt)cnt.textContent=n+' products';
  sec.querySelectorAll('p').forEach(function(el){
    if(el.textContent.trim()==='Not available right now.')el.style.display=n?'none':'block';
  });
  var e=sec.querySelector('.sp-empty,[id$="Empty"]');if(e)e.style.display=n?'none':'block';
}
window.__pjApplySection=applySection;
function bindBadge(b){
  if(b.dataset.pjBound)return;b.dataset.pjBound='1';
  b.addEventListener('click',function(){
    var sec=b.closest('section');if(!sec)return;
    var was=b.classList.contains('on');
    sec.querySelectorAll('.sp-badge-item.on').forEach(function(x){x.classList.remove('on');x.setAttribute('aria-pressed','false');});
    if(!was){b.classList.add('on');b.setAttribute('aria-pressed','true');}
    applySection(sec);
  });
}
function makeBadge(team,count){
  var b;
  if(templates[team]){b=templates[team].cloneNode(true);delete b.dataset.pjBound;}
  else{
    b=document.createElement('button');b.type='button';b.className='sp-badge-item';
    b.innerHTML='<span class="sp-badge-circle"><span style="font-weight:800;font-size:11px;text-align:center;padding:0 6px">'+esc(team.toUpperCase())+'</span></span><span class="sp-badge-label">'+esc(team)+'</span>';
  }
  b.dataset.team=team;b.dataset.count=count;
  b.classList.remove('on','sp-unavailable');
  b.setAttribute('aria-pressed','false');
  var shown=DISPLAY[team]||team;
  b.setAttribute('aria-label',shown+' ('+count+' products)');
  b.title=shown+' - '+count+' products';
  var na=b.querySelector('.sp-notavail');if(na)na.remove();
  var label=b.querySelector('.sp-badge-label');if(label)label.textContent=shown;
  ensureLogo(b,team);
  b.style.opacity='';b.style.filter='';
  bindBadge(b);
  return b;
}
function placeStaticCards(){
  var seasonGrid=gridOf(secEl('seasonPreview')),intlGrid=gridOf(secEl('intlPreview'));
  if(!seasonGrid||!intlGrid)return;
  [[seasonGrid,'season-26-27'],[intlGrid,'international']].forEach(function(pair){
    Array.prototype.slice.call(pair[0].querySelectorAll('.sp-card:not([data-product-id])')).forEach(function(card){
      card.dataset.team=canon(card.dataset.team);
      var want=targetCat(pair[1],card.dataset.team);
      if(want!==pair[1])(want==='international'?intlGrid:seasonGrid).appendChild(card);
    });
  });
}
function rebuildBadges(){
  placeStaticCards();
  SECTIONS.forEach(function(cfg){
    var sec=secEl(cfg.id);if(!sec)return;
    var grid=gridOf(sec),badgeGrid=sec.querySelector('.sp-badge-grid');
    if(!grid||!badgeGrid)return;
    var counts={};
    grid.querySelectorAll('.sp-card').forEach(function(card){
      card.dataset.team=canon(card.dataset.team);
      if(PSEUDO[card.dataset.team])return;
      counts[card.dataset.team]=(counts[card.dataset.team]||0)+1;
    });
    var teams=Object.keys(counts).sort(function(a,b){
      var ia=templateOrder.indexOf(a),ib=templateOrder.indexOf(b);
      if(ia>-1&&ib>-1)return ia-ib;
      if(ia>-1)return -1;if(ib>-1)return 1;
      return a.localeCompare(b);
    });
    var active=sec.querySelector('.sp-badge-item.on');
    var activeTeam=active?active.dataset.team:null;
    var existing={};
    badgeGrid.querySelectorAll('.sp-badge-item').forEach(function(el){existing[el.dataset.team]=el;});
    Object.keys(existing).forEach(function(t){if(!counts[t])existing[t].remove();});
    teams.forEach(function(team){
      var b=existing[team];
      if(!b){b=makeBadge(team,counts[team]);}
      else{
        b.dataset.count=counts[team];
        b.classList.remove('sp-unavailable');
        var shown2=DISPLAY[team]||team;
        b.setAttribute('aria-label',shown2+' ('+counts[team]+' products)');
        b.title=shown2+' - '+counts[team]+' products';
        var lab2=b.querySelector('.sp-badge-label');if(lab2)lab2.textContent=shown2;
        ensureLogo(b,team);
        var na=b.querySelector('.sp-notavail');if(na)na.remove();
        b.style.opacity='';b.style.filter='';
        bindBadge(b);
      }
      badgeGrid.appendChild(b);
    });
    if(activeTeam&&!counts[activeTeam])activeTeam=null;
    badgeGrid.querySelectorAll('.sp-badge-item').forEach(function(el){
      var on=el.dataset.team===activeTeam;
      el.classList.toggle('on',on);el.setAttribute('aria-pressed',on?'true':'false');
    });
    applySection(sec);
  });
  pruneHomeBadges();
}
window.__pjRebuildBadges=rebuildBadges;
function pruneHomeBadges(){
  if(!window.__pjProductsLoaded)return;
  var present={};
  SECTIONS.forEach(function(cfg){
    var grid=gridOf(secEl(cfg.id));if(!grid)return;
    grid.querySelectorAll('.sp-card').forEach(function(c){present[canon(c.dataset.team)]=1;});
  });
  document.querySelectorAll('#badgeRow .badge-item').forEach(function(item){
    var label=item.querySelector('.badge-label');
    var name=label?label.textContent.trim():'';
    if(name&&!present[canon(name)])item.remove();
  });
}
var rebuildTimer=null;
function scheduleRebuild(){
  if(rebuildTimer)return;
  rebuildTimer=setTimeout(function(){rebuildTimer=null;rebuildBadges();},60);
}
if(window.MutationObserver){
  SECTIONS.forEach(function(cfg){
    var grid=gridOf(secEl(cfg.id));
    if(grid)new MutationObserver(scheduleRebuild).observe(grid,{childList:true});
  });
  var badgeRow=document.getElementById('badgeRow');
  if(badgeRow)new MutationObserver(function(){pruneHomeBadges();}).observe(badgeRow,{childList:true,subtree:true});
}
rebuildBadges();
function link(){
 var a=window.PereiraAuth;if(!a||!a.supabase)return;
 a.supabase.from('products').select('*').eq('active',true).then(function(r){
  if(!r.data)return;window.__pjProducts=r.data;window.__pjProductsLoaded=true;
  rebuildBadges();
 });
}
setTimeout(link,1500);setInterval(link,6000);
var input=document.getElementById('teamSearchInput');
if(input)input.addEventListener('input',function(){setTimeout(function(){
 var q=input.value.trim().toLowerCase();if(!q||!window.__pjProducts)return;
 var box=document.getElementById('teamSearchResults');if(!box)return;
 window.__pjProducts.forEach(function(p){
  if((p.title+' '+p.team).toLowerCase().indexOf(q)===-1)return;
  if(box.textContent.indexOf(p.title)>-1)return;
  var card=document.createElement('div');card.className='srch-card';card.style.cursor='pointer';
  card.innerHTML='<div class="srch-card-img-box"><img src="'+esc(p.img_front_url)+'" style="width:100%;height:100%;object-fit:cover"></div><div class="srch-card-info"><div class="srch-card-name">'+esc(p.title)+'</div><div class="srch-card-sub"><span class="srch-card-price">\u20B9899</span></div></div>';
  card.addEventListener('click',function(){var m=document.getElementById('findTeamModal');if(m)m.classList.remove('open','active');if(window.__pereiraBuy&&window.__pereiraBuy.open2D)window.__pereiraBuy.open2D(p.title,p.img_front_url)});
  box.appendChild(card);
 });
},600)});setTimeout(function(){if(input)input.dispatchEvent(new Event('input2'))},900);
})();
