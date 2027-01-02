
(function(){
  ['player','retro','full','clearance','fanset','winter','cricket'].forEach(function(key){
    var sec=document.getElementById(key+'Preview');
    if(!sec)return;
    sec.querySelector('.sp-page-back').addEventListener('click',function(){
      document.body.classList.remove('sp-open');document.body.style.overflow='';
      sec.classList.add('closing');
      setTimeout(function(){sec.classList.remove('open');sec.classList.remove('closing');},300);
    });
    var grid=sec.querySelector('.sp-grid');
    function apply(){
      if(!grid)return;
      var active=sec.querySelector('.sp-badge-item.on');var team=active?active.dataset.team:null;
      var qEl=sec.querySelector('input[type="search"]');var q=qEl?qEl.value.trim().toLowerCase():'';
      var n=0;grid.querySelectorAll('.sp-card').forEach(function(card){var show=(!team||card.dataset.team===team)&&(!q||(card.dataset.name||'').toLowerCase().indexOf(q)>-1||(card.dataset.team||'').toLowerCase().indexOf(q)>-1);card.hidden=!show;card.style.display=show?'':'none';if(show)n++;});
      var cnt=sec.querySelector('.sp-top span');if(cnt)cnt.textContent=n+' products';
      sec.querySelectorAll('p').forEach(function(el){if(el.textContent.trim()==='Not available right now.')el.style.display=n?'none':'block';});
    }
    sec.querySelectorAll('.sp-badge-item').forEach(function(b){b.addEventListener('click',function(){var was=b.classList.contains('on');sec.querySelectorAll('.sp-badge-item.on').forEach(function(x){x.classList.remove('on');x.setAttribute('aria-pressed','false');});if(!was){b.classList.add('on');b.setAttribute('aria-pressed','true');}apply();});});
    var s=sec.querySelector('input[type="search"]');
    if(s){s.addEventListener('input',apply);
      s.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();s.blur();}});
      s.addEventListener('focus',function(){
        if(window.innerWidth<=900){setTimeout(function(){
          var topRow=s.closest('.sp-top');
          if(topRow){var y=0,el=topRow;while(el&&el!==sec){y+=el.offsetTop;el=el.offsetParent;}sec.scrollTo({top:Math.max(0,y-64),behavior:'smooth'});}
        },250);}
      });
    }
    window['open'+key.charAt(0).toUpperCase()+key.slice(1)+'Preview']=function(){
      ['mobileMenuModal','findTeamModal','bagModal'].forEach(function(id){var m=document.getElementById(id);if(m)m.classList.remove('open');});
      document.body.classList.remove('menu-open','mob-menu-open','modal-open');
      document.body.classList.add('sp-open');sec.style.display='';sec.classList.remove('closing');sec.classList.add('open');sec.scrollTop=0;document.body.style.overflow='hidden';
    };
  });
})();
