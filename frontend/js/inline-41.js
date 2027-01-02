(async function(){if(location.search.indexOf('fixteams=1')===-1)return;
document.body.innerHTML='<h1 id="s">Fixing teams...</h1>';var st=document.getElementById('s');
await new Promise(function(res){var i=setInterval(function(){if(window.PereiraAuth&&window.PereiraAuth.supabase){clearInterval(i);res()}},500)});
var sb=window.PereiraAuth.supabase;
var map={rma:'Real Madrid',bar:'Barcelona',barca:'Barcelona',barcelona:'Barcelona',ars:'Arsenal',arsenal:'Arsenal',mnu:'Man United',man:'Man United',manchester:'Man United',lvp:'Liverpool',liverpool:'Liverpool',arg:'Argentina',argentina:'Argentina',argn:'Argentina',baym:'Bayern Munich',acm:'AC Milan',ac:'AC Milan',mnc:'Man City',chl:'Chelsea',chelsea:'Chelsea',juv:'Juventus',port:'Portugal',por:'Portugal',eng:'England',england:'England',engl:'England',fra:'France',france:'France',ger:'Germany',germany:'Germany',grmn:'Germany',grmny:'Germany',asr:'AS Roma',com:'Como 1907',psg:'PSG',par:'PSG',span:'Spain',spain:'Spain',jpan:'Japan',braz:'Brazil',brazil:'Brazil',brzl:'Brazil',croatia:'Croatia',nap:'Napoli',aln:'Al Nassr',blgm:'Belgium',netherlands:'Netherlands',mxc:'Mexico',int:'Inter',eve:'Everton',ast:'Aston Villa'};
var rows=await sb.from('products').select('id,sku,title,team');var done=0;
for(var p of rows.data||[]){var pre=(p.sku||'').split('-')[0].toLowerCase();var team=map[pre];if(team&&p.team!==team){await sb.from('products').update({team:team}).eq('id',p.id);done++;st.textContent='Fixed '+done+' '+p.title+' -> '+team}}
st.textContent='TEAMS DONE fixed '+done;
})();