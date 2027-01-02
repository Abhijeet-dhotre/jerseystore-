
(function(){
  var gridByCat={'season-26-27':'spGrid','international':'intlGrid'};
  function inject(rows){
    (rows||[]).forEach(function(r){
      (r.categories||[]).forEach(function(rawCat){
        var cat=window.__pjTargetCat?window.__pjTargetCat(rawCat,r.team):rawCat;
        var sec=document.querySelector('[data-cat-grid="'+cat+'"]')||document.getElementById(gridByCat[cat]||'');
        if(!sec)return;
        if(sec.querySelector('[data-product-id="'+r.id+'"]'))return;
        var card=document.createElement('article');
        card.className='sp-card';card.dataset.team=window.__pjCanonTeam?window.__pjCanonTeam(r.team):r.team;card.dataset.rawTeam=r.team;card.dataset.price=r.fan_price||899;card.dataset.name=(r.title||'').toUpperCase();card.dataset.productId=r.id;card.style.cursor='pointer';
        card.innerHTML='<div class="sp-img"><img class="sp-front" src="'+r.img_front_url+'" alt=""><img class="sp-back" src="'+(r.img_back_url||r.img_front_url)+'" alt=""></div><h3>'+(r.title||'').toUpperCase()+'</h3><p class="sp-price">₹'+(r.fan_price||899)+'</p>';
        card.addEventListener('click',function(){
          var buy=window.__pereiraBuy;if(!buy)return;
          var page=card.closest('.sp-page,#seasonPreview,#intlPreview');
          function open(){window.scrollTo(0,0);buy.open2D({is2DOnly:true,rackName:'',team:r.team,kitLabel:r.title,kitColor:'#111827',title:r.title,price:r.fan_price||899,imgFront:r.img_front_url,imgBack:r.img_back_url||r.img_front_url,previewImages:r.preview_images||[],bg:'#0B1E2C',word:(r.team||'').toUpperCase(),wordColor:'#C9A24B'});}
          if(page&&page.classList.contains('open')){document.body.classList.remove('sp-open');document.body.style.overflow='';page.classList.add('closing');setTimeout(function(){page.classList.remove('open');page.classList.remove('closing');open();},300);}else open();
        });
        sec.appendChild(card);
        var empty=sec.closest('section')&&sec.closest('section').querySelector('p');
        // update count if present
      });
    });
    if(window.__pjRebuildBadges)window.__pjRebuildBadges();
    // hide Not available text where cards exist, update counts
    document.querySelectorAll('.sp-page,#seasonPreview,#intlPreview').forEach(function(sec){
      var grid=sec.querySelector('.sp-grid');if(!grid)return;
      var active=sec.querySelector('.sp-badge-item.on');var team=active?active.dataset.team:null;
      var qEl=sec.querySelector('input[type="search"]');var q=qEl?qEl.value.trim().toLowerCase():'';
      var n=0;grid.querySelectorAll('.sp-card').forEach(function(card){var show=(!team||card.dataset.team===team)&&(!q||(card.dataset.name||'').toLowerCase().indexOf(q)>-1||(card.dataset.team||'').toLowerCase().indexOf(q)>-1);card.hidden=!show;card.style.display=show?'':'none';if(show)n++;});
      var count=sec.querySelector('.sp-top span');if(count)count.textContent=n+' products';
      sec.querySelectorAll('p').forEach(function(el){if(el.textContent.trim()==='Not available right now.'&&n>0)el.style.display='none';});
    });
  }
  function load(){
    var auth=window.PereiraAuth;
    if(!auth||!auth.supabase){setTimeout(load,800);return;}
    auth.supabase.from('products').select('*').eq('active',true).then(function(res){if(!res.error)inject(res.data);});
  }
  // tag empty-section grids with category
  var map={playerPreview:'player-version',retroPreview:'retro',fullPreview:'full-sleeves',clearancePreview:'clearance',fansetPreview:'fan-set',winterPreview:'winter-collection',cricketPreview:'cricket'};
  Object.keys(map).forEach(function(id){var sec=document.getElementById(id);if(sec){var g=sec.querySelector('.sp-grid');if(g)g.dataset.catGrid=map[id];}});
  load();
})();
