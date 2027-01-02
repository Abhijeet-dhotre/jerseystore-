
(function(){
  function load(){
    var auth=window.PereiraAuth;
    if(!auth||!auth.supabase){setTimeout(load,800);return;}
    auth.supabase.from('jersey_overrides').select('*').then(function(r){
      if(r.error||!r.data)return;
      r.data.forEach(function(row){
        if(!row.img_front_url)return;
        document.querySelectorAll('.sp-card[data-name="'+row.name+'"]').forEach(function(card){
          var imgs=card.querySelectorAll('img');
          if(imgs[0])imgs[0].src=row.img_front_url;
          if(imgs[1]&&row.img_back_url)imgs[1].src=row.img_back_url;
        });
      });
    });
  }
  load();
})();
