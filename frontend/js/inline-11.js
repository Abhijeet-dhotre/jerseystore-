
(function(){
  var box=document.getElementById('pjaExistingList');if(!box)return;
  var bar=document.createElement('div');bar.id='pjaExistingFilters';
  bar.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px';
  bar.innerHTML='<input id="pjaExistSearch" type="search" placeholder="Search jersey..." style="flex:1;min-width:160px;padding:11px 14px;border:1px solid #e3e3e8;border-radius:999px;font-family:var(--font-sans);font-size:14px">'
    +'<select id="pjaExistClub" style="padding:11px 14px;border:1px solid #e3e3e8;border-radius:999px;font-family:var(--font-sans);font-size:14px;font-weight:600;background:#fff"><option value="">All Clubs</option></select>'
    +'<select id="pjaExistSection" style="padding:11px 14px;border:1px solid #e3e3e8;border-radius:999px;font-family:var(--font-sans);font-size:14px;font-weight:600;background:#fff"><option value="">All Sections</option><option value="season">Season 26-27 Kits</option><option value="international">International Kits</option></select>';
  box.before(bar);
  function tagRows(){
    var cards={};
    document.querySelectorAll('#spGrid .sp-card').forEach(function(c){cards[c.dataset.name]={team:c.dataset.team,section:'season'}});
    document.querySelectorAll('#intlGrid .sp-card').forEach(function(c){cards[c.dataset.name]={team:c.dataset.team,section:'international'}});
    var clubs={};
    Array.from(box.children).forEach(function(row){
      var title=(row.querySelector('div div')||{}).textContent||'';
      var info=cards[title.trim()]||{};
      row.dataset.team=info.team||'';row.dataset.section=info.section||'';row.dataset.title=title;
      if(info.team)clubs[info.team]=1;
    });
    var sel=document.getElementById('pjaExistClub');
    if(sel.options.length<=1)Object.keys(clubs).sort().forEach(function(c){var o=document.createElement('option');o.value=c;o.textContent=c;sel.appendChild(o);});
  }
  function apply(){
    tagRows();
    var q=document.getElementById('pjaExistSearch').value.trim().toUpperCase();
    var club=document.getElementById('pjaExistClub').value;
    var sec=document.getElementById('pjaExistSection').value;
    Array.from(box.children).forEach(function(row){
      var ok=(!q||(row.dataset.title||'').toUpperCase().indexOf(q)>-1)&&(!club||row.dataset.team===club)&&(!sec||row.dataset.section===sec);
      row.style.display=ok?'flex':'none';
    });
  }
  ['pjaExistSearch','pjaExistClub','pjaExistSection'].forEach(function(id){
    document.getElementById(id).addEventListener('input',apply);
    document.getElementById(id).addEventListener('change',apply);
  });
  setTimeout(tagRows,600);
})();
