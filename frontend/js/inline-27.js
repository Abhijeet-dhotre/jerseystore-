
(function(){
  if(location.search.indexOf('transfer=1')===-1)return;
  async function run(){
    var auth=window.PereiraAuth;
    if(!auth||!auth.supabase){setTimeout(run,800);return;}
    var sb=auth.supabase;
    var cards=[...document.querySelectorAll('#spGrid .sp-card,#intlGrid .sp-card')];
    var seen={},done=0,failed=[];
    for(var c of cards){
      var name=c.dataset.name;if(seen[name])continue;seen[name]=1;
      var imgs=c.querySelectorAll('img');var urls=[];
      for(var i=0;i<Math.min(2,imgs.length);i++){
        try{
          var res=await fetch(imgs[i].src);var blob=await res.blob();
          var ext=(imgs[i].src.split('.').pop()||'webp').split('?')[0].toLowerCase();
          var path='existing/'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-'+(i===0?'front':'back')+'.'+ext;
          var up=await sb.storage.from('product-images').upload(path,blob,{upsert:true,contentType:blob.type});
          if(up.error)throw up.error;
          urls.push(sb.storage.from('product-images').getPublicUrl(path).data.publicUrl);
        }catch(e){failed.push(name+':'+e.message);}
      }
      if(urls.length){
        var r=await sb.from('jersey_overrides').upsert({name:name,img_front_url:urls[0],img_back_url:urls[1]||urls[0],hidden:false,updated_at:new Date().toISOString()});
        if(r.error)failed.push(name+' db:'+r.error.message);else done++;
      }
    }
    document.title='TRANSFER DONE '+done+' FAILED '+failed.join(' | ');
    var div=document.createElement('div');div.id='transferResult';
    div.style.cssText='position:fixed;inset:auto 10px 10px 10px;background:#111;color:#0f0;padding:16px;z-index:99999;font-family:monospace';
    div.textContent='TRANSFER DONE '+done+' FAILED '+(failed.join(' | ')||'none');
    document.body.appendChild(div);
  }
  setTimeout(run,1500);
})();
