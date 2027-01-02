(async function(){if(location.search.indexOf('dedupe2=1')===-1)return;
document.body.innerHTML='<h1 id="s">Removing duplicate jerseys...</h1>';var st=document.getElementById('s');
await new Promise(function(res){var i=setInterval(function(){if(window.PereiraAuth&&window.PereiraAuth.supabase){clearInterval(i);res()}},500)});
var sb=window.PereiraAuth.supabase;
var rows=(await sb.from('products').select('*').order('created_at',{ascending:true})).data||[];
function base(p){return p.title.toUpperCase().replace(/MASTER VERSION|PLAYER VERSION|FAN VERSION|FANS VERSION|F\/S|FULL SLEEVE|HALF SLEEVE/g,'').replace(/[^A-Z0-9]/g,'')+'|'+(p.categories||[]).join(',')}
var seen={},deleted=0;
for(var p of rows){var k=base(p);if(seen[k]){await sb.from('products').delete().eq('id',p.id);deleted++;st.textContent='Deleted duplicate '+deleted+': '+p.title}else seen[k]=p.id}
st.textContent='DEDUPE2 DONE deleted '+deleted+' remaining '+(rows.length-deleted);
})();