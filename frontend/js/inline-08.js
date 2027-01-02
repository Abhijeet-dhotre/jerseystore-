
(function(){
  /* Home badge row -> open the section that actually contains that team
     (clubs prefer Season, nations International, otherwise the first
     section with the jersey, e.g. Al Nassr/Netherlands/Mexico in Winter)
     and activate its badge there. Teams with no jersey anywhere are
     pruned from the row by inline-39 once products load. */
  var clubMap={'Real Madrid':'Real Madrid','Barcelona':'Barcelona','Man Utd':'Man United','Liverpool':'Liverpool','Arsenal':'Arsenal','Man City':'Man City','Chelsea':'Chelsea','PSG':'PSG','Bayern':'Bayern Munich','Inter Miami':'Inter Miami','Al Nassr':'Al Nassr','AC Milan':'AC Milan','Inter':'Inter','Juventus':'Juventus','Dortmund':'Dortmund','Borussia Dortmund':'Dortmund','Atletico Madrid':'Atletico Madrid','Newcastle United':'Newcastle United','Ajax':'Ajax','Como 1907':'Como 1907','Aston Villa':'Aston Villa','AS Roma':'AS Roma','Napoli':'Napoli','Everton':'Everton'};
  var nationNames=['Argentina','Brazil','Portugal','France','England','Spain','Germany','Netherlands','Belgium','Croatia','Uruguay','Morocco','Japan','South Korea','USA','Mexico','India'];
  var SECTIONS=[
    {id:'seasonPreview',fn:'openSeasonPreview'},
    {id:'intlPreview',fn:'openIntlPreview'},
    {id:'retroPreview',fn:'openRetroPreview'},
    {id:'fullPreview',fn:'openFullPreview'},
    {id:'winterPreview',fn:'openWinterPreview'},
    {id:'clearancePreview',fn:'openClearancePreview'},
    {id:'fansetPreview',fn:'openFansetPreview'},
    {id:'cricketPreview',fn:'openCricketPreview'}
  ];
  document.addEventListener('click',function(e){
    var item=e.target.closest('#badgeRow .badge-item');
    if(!item)return;
    var label=item.querySelector('.badge-label');
    var name=label?label.textContent.trim():'';
    var isNation=nationNames.indexOf(name)>-1;
    var team=isNation?name:clubMap[name];
    if(!team)return;
    var preferred=isNation?'intlPreview':'seasonPreview';
    var containing=SECTIONS.filter(function(cfg){
      var sec=document.getElementById(cfg.id);
      return sec&&sec.querySelector('.sp-grid .sp-card[data-team="'+team+'"]');
    });
    if(!containing.length)return; /* no jersey anywhere: leave original toast */
    var target=containing.filter(function(c){return c.id===preferred;})[0]||containing[0];
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    if(window[target.fn])window[target.fn]();
    var sec=document.getElementById(target.id);
    if(!sec)return;
    var badge=sec.querySelector('.sp-badge-item[data-team="'+team+'"]');
    if(badge&&!badge.classList.contains('on'))badge.click();
  },true);
})();
