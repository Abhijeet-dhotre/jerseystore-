
(function(){
  // ---- Team logo picker (replaces typing team name) ----
  var teamInput=document.getElementById('pjCatTeam');
  var leagueSel=document.getElementById('pjCatLeague');
  if(teamInput){
    teamInput.style.display='none';teamInput.removeAttribute('required');
    var picker=document.createElement('div');picker.id='pjTeamLogoPicker';
    picker.style.cssText='grid-column:1/-1';
    picker.innerHTML='<label style="font-size:13px;font-weight:700">Select Team (tap logo)</label><div id="pjTeamLogos" style="display:flex;flex-wrap:wrap;gap:10px;margin-top:8px"></div><div id="pjTeamChosen" style="font-size:13px;font-weight:700;margin-top:8px;color:#0a7d33"></div>';
    teamInput.closest('.pja-field').after(picker);
    var LEAGUES={
      'la-liga':['Real Madrid','Barcelona','Atletico Madrid'],
      'premier-league':['Man United','Liverpool','Arsenal','Man City','Chelsea','Aston Villa'],
      'serie-a':['AC Milan','Inter','Juventus','Como 1907','AS Roma','Napoli'],
      'europe':['Bayern Munich','PSG','Dortmund','Ajax','Celtic'],
      'national-teams':['Argentina','Portugal','Brazil','France','England','Spain','Germany','Netherlands','Belgium','Croatia','Uruguay','Morocco','Japan','South Korea','USA','Mexico'],
      'world-cult':['Inter Miami','Al Nassr','Boca Juniors','Venezia'],
      'indian-cricket':['India']
    };
    function logoFor(name){
      var img=null;
      document.querySelectorAll('.fav-badge-item,.sp-badge-item').forEach(function(b){
        var t=(b.textContent||'').trim().toUpperCase();
        if(!img&&(t===name.toUpperCase()||t.indexOf(name.toUpperCase())===0)){var i=b.querySelector('img');if(i)img=i.src;}
      });
      return img;
    }
    function renderLogos(){
      var league=(leagueSel.value||'la-liga|').split('|')[0];
      var box=document.getElementById('pjTeamLogos');box.innerHTML='';
      (LEAGUES[league]||[]).forEach(function(name){
        var btn=document.createElement('button');btn.type='button';btn.title=name;
        btn.style.cssText='width:64px;background:#fff;border:2px solid #e3e3e8;border-radius:16px;padding:8px 4px;cursor:pointer;text-align:center';
        var src=logoFor(name);
        btn.innerHTML=(src?'<img src="'+src+'" style="width:38px;height:38px;object-fit:contain;display:block;margin:0 auto">':'<div style="height:38px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:11px">'+name+'</div>')+'<div style="font-size:9.5px;font-weight:700;margin-top:4px;line-height:1.2">'+name+'</div>';
        btn.addEventListener('click',function(){
          teamInput.value=name;
          box.querySelectorAll('button').forEach(function(b){b.style.borderColor='#e3e3e8'});
          btn.style.borderColor='#C9A24B';
          document.getElementById('pjTeamChosen').textContent='Selected: '+name;
        });
        box.appendChild(btn);
      });
    }
    leagueSel.addEventListener('change',renderLogos);renderLogos();
  }
  // ---- Price presets + custom ----
  var priceInput=document.getElementById('pjCatPrice');
  if(priceInput){
    var wrap=document.createElement('div');
    wrap.innerHTML='<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px">'+[799,899,999,1199,1200,1800].map(function(v){return '<button type="button" data-price="'+v+'" style="background:#f5f5f7;border:1px solid #e3e3e8;border-radius:999px;padding:8px 14px;font-weight:700;cursor:pointer">₹'+v+'</button>'}).join('')+'</div><div style="font-size:12px;color:#666;margin-top:6px">Tap a price, or type custom price above.</div>';
    priceInput.after(wrap);
    wrap.querySelectorAll('[data-price]').forEach(function(b){b.addEventListener('click',function(){priceInput.value=b.dataset.price;});});
  }
  // ---- Extra preview images (multiple) ----
  var backInput=document.getElementById('pjCatImgDetail');
  if(backInput&&!document.getElementById('pjCatPreviewImgs')){
    var field=document.createElement('div');field.className='pja-field';field.style.gridColumn='1/-1';
    field.innerHTML='<label for="pjCatPreviewImgs">Preview Images (multiple, optional)</label><input type="file" class="pja-input" id="pjCatPreviewImgs" accept="image/*" multiple style="padding:8px"><div id="pjPreviewThumbs" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"></div>';
    backInput.closest('.pja-field').after(field);
    field.querySelector('input').addEventListener('change',function(e){
      var box=document.getElementById('pjPreviewThumbs');box.innerHTML='';
      Array.from(e.target.files).forEach(function(f){var img=document.createElement('img');img.src=URL.createObjectURL(f);img.style.cssText='width:64px;height:80px;object-fit:cover;border-radius:10px';box.appendChild(img);});
    });
  }
  // ---- Existing website jerseys in admin (edit / hide) ----
  var list=document.getElementById('pjaProductsList');
  if(list){
    var head=document.createElement('div');head.className='pja-section-head';
    head.innerHTML='<div class="pja-section-title">Existing Website Jerseys</div>';
    var box=document.createElement('div');box.id='pjaExistingList';
    list.after(box);list.after(head);
    var overrides={};
    function save(name){apply();var auth=window.PereiraAuth;if(auth&&auth.supabase&&name){var o=overrides[name]||{};auth.supabase.from('jersey_overrides').upsert({name:name,title:o.title||null,price:o.price||null,hidden:!!o.hidden,updated_at:new Date().toISOString()}).then(function(r){if(r.error)alert('Save failed: '+r.error.message);});}}
    function cards(){return Array.from(document.querySelectorAll('#spGrid .sp-card,#intlGrid .sp-card'));}
    function apply(){
      cards().forEach(function(c){
        var name=c.dataset.name;var o=overrides[name];
        c.style.display=(o&&o.hidden)?'none':'';
        if(o&&o.title){var t=c.querySelector('h3');if(t)t.textContent=o.title;}
        if(o&&o.price){var pr=c.querySelector('.sp-price');if(pr)pr.textContent='₹'+o.price;c.dataset.price=o.price;}
      });
    }
    function render(){
      box.innerHTML='';
      var seen={};
      cards().forEach(function(c){
        var name=c.dataset.name;if(seen[name])return;seen[name]=1;
        var o=overrides[name]||{};
        var row=document.createElement('div');
        row.style.cssText='display:flex;align-items:center;gap:12px;background:#fff;border:1px solid #eee;border-radius:16px;padding:10px 12px;margin-bottom:8px;opacity:'+(o.hidden?'.45':'1');
        var img=c.querySelector('img');
        row.innerHTML=(img?'<img src="'+img.src+'" style="width:44px;height:55px;object-fit:cover;border-radius:8px">':'')+'<div style="flex:1"><div style="font-weight:800;font-size:13.5px">'+(o.title||name)+'</div><div style="font-size:12.5px;color:#666">₹'+(o.price||c.dataset.price||899)+(o.hidden?' · Hidden':'')+'</div></div>';
        var edit=document.createElement('button');edit.type='button';edit.textContent='Edit';edit.className='pja-btn';
        edit.addEventListener('click',function(){
          var title=prompt('Jersey title',o.title||name);if(title===null)return;
          var price=prompt('Price ₹',o.price||c.dataset.price||899);if(price===null)return;
          overrides[name]=Object.assign({},o,{title:title.toUpperCase(),price:Number(price)||899});save(name);render();
        });
        var hide=document.createElement('button');hide.type='button';hide.textContent=o.hidden?'Show':'Delete';hide.className='pja-btn';
        hide.addEventListener('click',function(){
          if(!o.hidden&&!confirm('Remove "'+name+'" from website? You can Show it again from here.'))return;
          overrides[name]=Object.assign({},o,{hidden:!o.hidden});save(name);render();
        });
        row.appendChild(edit);row.appendChild(hide);box.appendChild(row);
      });
    }
    render();apply();
    (function loadOverrides(){var auth=window.PereiraAuth;if(!auth||!auth.supabase){setTimeout(loadOverrides,800);return;}
      auth.supabase.from('jersey_overrides').select('*').then(function(r){if(!r.error&&r.data){r.data.forEach(function(row){overrides[row.name]={title:row.title,price:row.price,hidden:row.hidden};});render();apply();}});})();
  }
})();
