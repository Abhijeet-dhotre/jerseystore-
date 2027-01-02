(function(){
  function render(){
    var pane=document.getElementById('pjaPane_products'); if(!pane||!window.__pjRacks)return;
    if(document.getElementById('pjRailAdmin'))return;
    var box=document.createElement('div'); box.id='pjRailAdmin';
    box.style.cssText='margin:18px 0;padding:16px;background:#fff;border:1px solid #e3e3e8;border-radius:16px';
    box.innerHTML='<h3 style="margin:0 0 4px">3D Rail Order</h3><p style="margin:0 0 12px;color:#666;font-size:13px">Current 3D rail jerseys. Use up/down, then Save Order.</p><div id="pjRailList"></div><button type="button" id="pjRailSave" class="pja-btn" style="margin-top:12px">Save Order</button> <span id="pjRailMsg" style="font-size:13px"></span>';
    pane.appendChild(box);
    var list=box.querySelector('#pjRailList');
    window.__pjRacks.forEach(function(r){
      var h=document.createElement('div'); h.textContent=r.label; h.style.cssText='font-weight:700;margin:14px 0 6px'; list.appendChild(h);
      r.teams.forEach(function(t){
        var row=document.createElement('div'); row.dataset.rack=r.id; row.dataset.key=t.textureKey+'|'+t.name;
        row.style.cssText='display:flex;align-items:center;gap:10px;padding:7px 0;border-bottom:1px solid #eee';
        row.innerHTML='<img src="'+(window.__pjRailTextures[t.textureKey]||'')+'" style="width:42px;height:42px;object-fit:contain;background:#f5f5f7;border-radius:8px"><span style="flex:1">'+t.name+'</span><button type="button" data-d="-1">↑</button><button type="button" data-d="1">↓</button>';
        row.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){
          var sib=b.dataset.d==='-1'?row.previousElementSibling:row.nextElementSibling;
          if(!sib||!sib.dataset.key||sib.dataset.rack!==r.id)return;
          if(b.dataset.d==='-1')list.insertBefore(row,sib); else list.insertBefore(sib,row);
        });});
        list.appendChild(row);
      });
    });
    box.querySelector('#pjRailSave').addEventListener('click',async function(){
      var msg=box.querySelector('#pjRailMsg'); msg.textContent='Saving...';
      var ord={}; list.querySelectorAll('[data-key]').forEach(function(row){(ord[row.dataset.rack]=ord[row.dataset.rack]||[]).push(row.dataset.key);});
      try{
        var auth=window.PereiraAuth; if(!auth||!auth.supabase)throw new Error('Admin not ready');
        var r=await auth.supabase.from('store_settings').update({rail_order:ord}).eq('id',1);
        if(r.error)throw r.error; msg.textContent='Saved ✓ Homepage rail updated.';
      }catch(e){msg.textContent='Save failed: '+(e.message||e);}
    });
  }
  setInterval(render,1000);
})();
