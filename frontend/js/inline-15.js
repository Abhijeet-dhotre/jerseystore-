
(function(){
  var btn=document.getElementById('pjaRefreshBtn');
  if(btn)btn.style.display='none';
  // realtime: poll products, inject new section cards, prune deleted, refresh homepage rows
  var gridByCat={'season-26-27':'spGrid','international':'intlGrid'};
  function sync(){
    var auth=window.PereiraAuth;if(!auth||!auth.supabase)return;
    auth.supabase.from('products').select('*').eq('active',true).then(function(res){
      if(res.error)return;
      var rows=res.data||[];var ids={};
      rows.forEach(function(r){ids[r.id]=1;});
      document.querySelectorAll('[data-product-id]').forEach(function(c){if(!ids[c.dataset.productId])c.remove();});
      rows.forEach(function(r){
        var wantCats=(r.categories||[]).map(function(rawCat){return window.__pjTargetCat?window.__pjTargetCat(rawCat,r.team):rawCat;});
        /* admin team/category change: move card out of sections it no
           longer belongs to (e.g. national team filed under Season) */
        document.querySelectorAll('[data-product-id="'+r.id+'"]').forEach(function(c){
          var g=c.closest('.sp-grid');var gCat=g?(g.dataset.catGrid||(g.id==='spGrid'?'season-26-27':g.id==='intlGrid'?'international':null)):null;
          if(gCat&&wantCats.indexOf(gCat)===-1)c.remove();
          else{c.dataset.team=window.__pjCanonTeam?window.__pjCanonTeam(r.team):r.team;c.dataset.rawTeam=r.team;}
        });
        wantCats.forEach(function(cat){
          var sec=document.querySelector('[data-cat-grid="'+cat+'"]')||document.getElementById(gridByCat[cat]||'');
          if(!sec||sec.querySelector('[data-product-id="'+r.id+'"]'))return;
          var card=document.createElement('article');
          card.className='sp-card';card.dataset.team=window.__pjCanonTeam?window.__pjCanonTeam(r.team):r.team;card.dataset.rawTeam=r.team;card.dataset.price=r.fan_price||899;card.dataset.name=(r.title||'').toUpperCase();card.dataset.productId=r.id;card.style.cursor='pointer';
          card.innerHTML='<div class="sp-img"><img class="sp-front" src="'+r.img_front_url+'" alt=""><img class="sp-back" src="'+(r.img_back_url||r.img_front_url)+'" alt=""></div><h3>'+(r.title||'').toUpperCase()+'</h3><p class="sp-price">₹'+(r.fan_price||899)+'</p>';
          sec.appendChild(card);
        });
      });
      if(window.__pjRebuildBadges)window.__pjRebuildBadges();
      ['seasonPreview','playerPreview','intlPreview','retroPreview','fullPreview','clearancePreview','fansetPreview','winterPreview','cricketPreview'].forEach(function(id){var sec=document.getElementById(id);if(!sec)return;var grid=sec.querySelector('.sp-grid');var active=sec.querySelector('.sp-badge-item.on');var team=active?active.dataset.team:null;var qEl=sec.querySelector('input[type="search"]');var q=qEl?qEl.value.trim().toLowerCase():'';var n=0;grid.querySelectorAll('.sp-card').forEach(function(card){var show=(!team||card.dataset.team===team)&&(!q||(card.dataset.name||'').toLowerCase().indexOf(q)>-1||(card.dataset.team||'').toLowerCase().indexOf(q)>-1);card.hidden=!show;card.style.display=show?'':'none';if(show)n++;});var cnt=sec.querySelector('.sp-top span');if(cnt)cnt.textContent=n+' products';});
      if(auth.refreshStorefrontDrops)auth.refreshStorefrontDrops();
    });
  }
  setInterval(sync,5000);
})();
