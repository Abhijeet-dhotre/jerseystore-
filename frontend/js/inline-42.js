(async function(){if(location.search.indexOf('dedupe=1')===-1)return;
document.body.innerHTML='<h1 id="s">Deduping...</h1>';var st=document.getElementById('s');
await new Promise(function(res){var i=setInterval(function(){if(window.PereiraAuth&&window.PereiraAuth.supabase){clearInterval(i);res()}},500)});
var sb=window.PereiraAuth.supabase;
var rows=(await sb.from('products').select('*').order('created_at',{ascending:true})).data||[];
var seen={},deleted=0,fixed=0;
for(var p of rows){
 var sku=(p.sku||'').toLowerCase();
 var team=null;
 if(sku.indexOf('int-mia')===0||/inter miami|int mia/.test(p.title.toLowerCase()))team='Inter Miami';
 else if(sku.indexOf('int-mil')===0||sku.indexOf('inter-')===0||/inter milan|int mil/.test(p.title.toLowerCase()))team='Inter';
 if(team&&p.team!==team){await sb.from('products').update({team:team}).eq('id',p.id);p.team=team;fixed++}
 var key=(p.title.toUpperCase().replace(/\s+/g,' '))+'|'+(p.categories||[]).join(',');
 if(seen[key]){await sb.from('products').delete().eq('id',p.id);deleted++;st.textContent='Deleted '+deleted+' '+p.title}
 else seen[key]=p.id;
}
st.textContent='DEDUPE DONE deleted '+deleted+' interFixed '+fixed+' remaining '+(rows.length-deleted);
})();