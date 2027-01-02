(async function(){if(location.search.indexOf('bulk=1')===-1)return;
document.body.innerHTML='<h1 id="bulkStatus">Bulk adding one by one...</h1>';var st=document.getElementById('bulkStatus');
await new Promise(function(res){var i=setInterval(function(){if(window.PereiraAuth&&window.PereiraAuth.supabase){clearInterval(i);res()}},500)});
var sb=window.PereiraAuth.supabase;
var existing=await sb.from('products').select('title,sku');var have={};(existing.data||[]).forEach(function(p){have[p.title.toUpperCase()]=1;have[p.sku]=1});
var added=0,skipped=0,failed=0,err='';
for(var page=1;page<=5;page++){
 var d=await (await fetch('https://youthiques.in/products.json?limit=250&page='+page)).json();if(!d.products.length)break;
 for(var p of d.products){
  var h=p.handle.toLowerCase(),t=p.title.toLowerCase();
  if(/kid|kids|custom|shorts|sock|cap|scarf|keychain/.test(h+t)||!p.images.length){skipped++;continue}
  var title=p.title.toUpperCase().replace(/PLAYER VERSION|FAN VERSION/g,'MASTER VERSION');
  if(have[title]||have[h]){skipped++;continue}
  var cats=[];
  if(/full-sleeve|full sleeve|long-sleeve/.test(h+t))cats.push('full-sleeves');
  else if(/retro/.test(h+t))cats.push('retro');
  else if(/windbreaker|winter|jacket/.test(h+t))cats.push('winter-collection');
  else if(/fan-set|set/.test(h+t))cats.push('fan-set');
  else if(/wc-26|world-cup/.test(h))cats.push('international');
  else cats.push('season-26-27');
  var price=cats[0]==='full-sleeves'?999:899;
  var ins=await sb.from('products').insert({sku:h,title:title,team:p.title.split(' ')[0],rack_id:cats[0]==='international'?'national-teams':'premier-league',rack_name:cats[0],kit_label:'New Drop',fan_price:price,player_price:price+100,categories:cats,placement:null,img_front_url:p.images[0].src,img_back_url:p.images[1]?p.images[1].src:p.images[0].src,preview_images:[],active:true});
  if(ins.error){failed++;err=JSON.stringify(ins.error)}else{added++;have[title]=1}
  st.textContent='Added '+added+' skipped '+skipped+' failed '+failed+' '+title;
 }
}
st.textContent='BULK DONE added '+added+' skipped '+skipped+' failed '+failed+' '+err;
})();