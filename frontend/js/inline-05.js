
(function(){
  function norm(s){return (s||'').toLowerCase().replace(/player version/g,'').replace(/[^a-z0-9]/g,'');}
  document.querySelectorAll('#spGrid .sp-card, #intlGrid .sp-card').forEach(function(card){
    card.style.cursor='pointer';
    card.addEventListener('click',function(){
      var sec=card.closest('#intlPreview')||document.getElementById('seasonPreview');
      var buy=window.__pereiraBuy;
      function openBuy(){
        window.scrollTo(0,0);
        if(!buy) return;
        var key=norm(card.dataset.name);
        var item=buy.items.find(function(it){var t=norm(it.title); return t===key||key.indexOf(t)===0||t.indexOf(key)===0;});
        if(item){ buy.jump(item); return; }
        var imgs=card.querySelectorAll('.sp-img img');
        buy.open2D({ is2DOnly:true, rackName:sec&&sec.id==='intlPreview'?'International Kits':'Season 26-27 Kits', team:card.dataset.team,
          kitLabel:card.dataset.name.replace(/ PLAYER VERSION$/i,''), kitColor:'#111827',
          title:card.dataset.name.replace(/ PLAYER VERSION$/i,''), price:899,
          imgFront:imgs[0]?imgs[0].src:'', imgBack:imgs[1]?imgs[1].src:'',
          bg:'#0B1E2C', word:(card.dataset.team||'').toUpperCase(), wordColor:'#C9A24B' });
      }
      if(sec&&sec.classList.contains('open')){
        document.body.classList.remove('sp-open');document.body.style.overflow='';
        sec.classList.add('closing');
        setTimeout(function(){sec.classList.remove('open');sec.classList.remove('closing');openBuy();},300);
      }else{openBuy();}
    });
  });
})();
