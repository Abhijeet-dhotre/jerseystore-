
(function(){
  var sec=document.getElementById('intlPreview'), grid=document.getElementById('intlGrid');
  document.getElementById('intlBackBtn').addEventListener('click',function(){document.body.classList.remove('sp-open');document.body.style.overflow='';sec.classList.add('closing');setTimeout(function(){sec.classList.remove('open');sec.classList.remove('closing');},300);});
  function apply(){
    var active=sec.querySelector('.sp-badge-item.on');
    var team=active?active.dataset.team:null;
    var qEl=document.getElementById('intlSearch');
    var q=qEl?qEl.value.trim().toLowerCase():'';
    var n=0;
    [].forEach.call(grid.querySelectorAll('.sp-card'),function(card){
      var show=(!team||card.dataset.team===team)&&(!q||card.dataset.name.toLowerCase().indexOf(q)>-1||card.dataset.team.toLowerCase().indexOf(q)>-1);
      card.hidden=!show; card.style.display=show?'':'none'; if(show)n++;
    });
    document.getElementById('intlCount').textContent=n+' products';
    var e=document.getElementById('intlEmpty');if(e)e.style.display=n?'none':'block';
  }
  sec.querySelectorAll('.sp-badge-item').forEach(function(b){b.addEventListener('click',function(){
    var wasOn=b.classList.contains('on');
    sec.querySelectorAll('.sp-badge-item.on').forEach(function(x){x.classList.remove('on');x.setAttribute('aria-pressed','false');});
    if(!wasOn){b.classList.add('on');b.setAttribute('aria-pressed','true');}
    apply();
  });});
  var s=document.getElementById('intlSearch');
  if(s){
    s.addEventListener('input',apply);
    s.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();apply();s.blur();}});
    s.addEventListener('focus',function(){
      if(window.innerWidth<=900){setTimeout(function(){
        var topRow=s.closest('.sp-top');
        if(topRow){var y=0,el=topRow;while(el&&el!==sec){y+=el.offsetTop;el=el.offsetParent;}sec.scrollTo({top:Math.max(0,y-64),behavior:'smooth'});}
      },250);}
    });
  }
  window.openIntlPreview=function(){
    ['mobileMenuModal','findTeamModal','bagModal'].forEach(function(id){var m=document.getElementById(id);if(m)m.classList.remove('open');});
    document.body.classList.remove('menu-open','mob-menu-open','modal-open');
    document.body.classList.add('sp-open');sec.style.display='';sec.classList.remove('closing');sec.classList.add('open');sec.scrollTop=0;document.body.style.overflow='hidden';
  };
})();
