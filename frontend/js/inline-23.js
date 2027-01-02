
(function(){
  var editing=null; // {type:'product',id} or {type:'existing',name}
  function setForm(o){
    document.getElementById('pjCatTitle').value=o.title||'';
    document.getElementById('pjCatTeam').value=o.team||'';
    var league=document.getElementById('pjCatLeague');
    if(o.rack_id){for(var i=0;i<league.options.length;i++){if(league.options[i].value.indexOf(o.rack_id+'|')===0){league.selectedIndex=i;break;}}}
    league.dispatchEvent(new Event('change'));
    document.getElementById('pjCatPrice').value=o.price||899;
    document.querySelectorAll('input[name="pjCatCategory"]').forEach(function(c){c.checked=(o.categories||[]).indexOf(c.value)>-1;});
    document.querySelectorAll('input[name="pjCatPlacement"]').forEach(function(r){r.checked=(r.value===(o.placement||'none'));});
    var chosen=document.getElementById('pjTeamChosen');if(chosen)chosen.textContent=o.team?('Selected: '+o.team):'';
    var btn=document.querySelector('#pjAdminAddJerseyForm button[type="submit"]');
    if(btn)btn.textContent='Save Changes';
    document.getElementById('pjCatTitle').scrollIntoView({behavior:'smooth',block:'center'});
  }
  // Published Edit buttons
  setInterval(function(){
    document.querySelectorAll('#pjaProductsList .pja-prod-row').forEach(function(row){
      if(row.querySelector('.pj-edit-btn'))return;
      var del=Array.from(row.querySelectorAll('button')).find(function(b){return /delete/i.test(b.textContent);});
      if(!del)return;
      var edit=document.createElement('button');edit.type='button';edit.textContent='Edit';edit.className='pja-btn pj-edit-btn';
      edit.addEventListener('click',function(){
        var title=(row.textContent||'').trim().split('\n')[0].trim();
        var auth=window.PereiraAuth;if(!auth||!auth.supabase)return;
        auth.supabase.from('products').select('*').ilike('title',title).limit(1).then(function(r){
          if(r.error||!r.data||!r.data.length){alert('Could not load jersey');return;}
          var p=r.data[0];editing={type:'product',id:p.id,old:p};
          setForm({title:p.title,team:p.team,rack_id:p.rack_id,price:p.fan_price,categories:p.categories,placement:p.placement});
        });
      });
      del.before(edit);
    });
  },1200);
  // Existing Edit override (capture, before prompt handler)
  document.addEventListener('click',function(e){
    var box=document.getElementById('pjaExistingList');
    if(!box||!box.contains(e.target))return;
    var btn=e.target.closest('button');
    if(!btn||btn.textContent.trim()!=='Edit')return;
    e.preventDefault();e.stopPropagation();
    var row=btn.closest('#pjaExistingList > *');
    var name=(row.dataset.title||'').trim();
    if(!name){var t=(row.textContent||'').toUpperCase();document.querySelectorAll('#spGrid .sp-card,#intlGrid .sp-card').forEach(function(c){if(t.indexOf(c.dataset.name)>-1)name=c.dataset.name;});}
    var map={};
    document.querySelectorAll('#spGrid .sp-card,#intlGrid .sp-card').forEach(function(c){map[c.dataset.name]=c;});
    var card=map[name];
    editing={type:'existing',name:name};
    setForm({title:name,team:card?card.dataset.team:'',price:card?card.dataset.price:899,categories:document.querySelector('#spGrid .sp-card[data-name="'+name+'"]')?['season-26-27']:['international'],placement:'none'});
  },true);
  // Intercept submit when editing
  document.addEventListener('submit',function(e){
    if(e.target.id!=='pjAdminAddJerseyForm'||!editing)return;
    e.preventDefault();e.stopPropagation();
    var auth=window.PereiraAuth;var sb=auth&&auth.supabase;if(!sb)return;
    var title=document.getElementById('pjCatTitle').value.trim();
    var team=document.getElementById('pjCatTeam').value.trim();
    var price=Number(document.getElementById('pjCatPrice').value||899);
    var cats=Array.from(document.querySelectorAll('input[name="pjCatCategory"]:checked')).map(function(c){return c.value;});
    var placement=document.querySelector('input[name="pjCatPlacement"]:checked')?.value||'none';
    var leagueVal=(document.getElementById('pjCatLeague').value||'').split('|');
    function done(msg){alert(msg);editing=null;var btn=document.querySelector('#pjAdminAddJerseyForm button[type="submit"]');if(btn)btn.textContent='Add Jersey';e.target.reset();try{history.replaceState(null,'','/admin/products');}catch(_){} if(window.PereiraAdmin&&window.PereiraAdmin.render)window.PereiraAdmin.render(); if(window.PereiraAuth&&window.PereiraAuth.refreshStorefrontDrops)window.PereiraAuth.refreshStorefrontDrops();}
    if(editing.type==='existing'){
      sb.from('jersey_overrides').upsert({name:editing.name,title:title.toUpperCase(),price:price,hidden:false,updated_at:new Date().toISOString()}).then(function(r){
        if(r.error)alert('Save failed: '+r.error.message);else done('Saved changes');
      });
      return;
    }
    var update={title:title,team:team,fan_price:price,player_price:price+100,categories:cats,placement:placement==='none'?null:placement,rack_id:leagueVal[0],rack_name:leagueVal[1]};
    var front=document.getElementById('pjCatImgFront').files[0];
    var back=document.getElementById('pjCatImgDetail').files[0];
    var previews=Array.from(document.getElementById('pjCatPreviewImgs')?.files||[]);
    function save(){
      sb.from('products').update(update).eq('id',editing.id).then(function(r){
        if(r.error)alert('Save failed: '+r.error.message);else done('Saved changes');
      });
    }
    var chain=Promise.resolve();
    if(front&&auth.uploadProductImage)chain=chain.then(function(){return auth.uploadProductImage(front,'edit-front-'+Date.now()).then(function(u){update.img_front_url=u;});});
    if(back&&auth.uploadProductImage)chain=chain.then(function(){return auth.uploadProductImage(back,'edit-back-'+Date.now()).then(function(u){update.img_back_url=u;});});
    if(previews.length&&auth.uploadProductImage)chain=chain.then(function(){
      update.preview_images=[];
      return previews.reduce(function(p,f,i){return p.then(function(){return auth.uploadProductImage(f,'edit-preview-'+Date.now()+'-'+i).then(function(u){update.preview_images.push(u);});});},Promise.resolve());
    });
    chain.then(save).catch(function(err){alert('Upload failed: '+(err.message||err));});
  },true);
})();
