
(function(){
  async function check(){
    var auth=window.PereiraAuth;if(!auth||!auth.supabase)return;
    var r=await auth.supabase.auth.getUser();
    var user=r.data&&r.data.user;if(!user)return;
    var provider=user.app_metadata&&user.app_metadata.provider;
    if(provider!=='google')return;
    if(localStorage.getItem('pjProfileAsked_'+user.id))return;
    var prof=await auth.supabase.from('profiles').select('*').eq('id',user.id).maybeSingle();
    var p=prof.data||{};
    if(p.phone&&p.address)return;
    if(document.getElementById('pjProfileBox'))return;
    var box=document.createElement('div');box.id='pjProfileBox';
    box.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:10070;display:flex;align-items:center;justify-content:center;padding:16px';
    box.innerHTML='<div style="background:#fff;border-radius:20px;padding:26px;max-width:420px;width:100%;font-family:var(--font-sans)"><div style="font-family:var(--font-serif);font-size:24px;font-weight:800">Almost done</div><p style="color:#666;font-size:14px">Add your mobile number and address for delivery.</p><label style="font-size:11px;font-weight:800">MOBILE NUMBER</label><input id="pjProfPhone" placeholder="+91 98765 43210" style="width:100%;padding:12px;border:1.5px solid #ddd;border-radius:12px;margin:6px 0 14px;box-sizing:border-box"><label style="font-size:11px;font-weight:800">ADDRESS</label><textarea id="pjProfAddr" placeholder="House no, street, city, PIN" style="width:100%;padding:12px;border:1.5px solid #ddd;border-radius:12px;margin:6px 0 14px;box-sizing:border-box;min-height:80px"></textarea><button id="pjProfSave" style="width:100%;padding:13px;border:none;border-radius:12px;background:#111;color:#fff;font-weight:800;cursor:pointer">Save</button><button id="pjProfSkip" style="width:100%;padding:10px;border:none;background:none;color:#666;font-weight:600;cursor:pointer">Skip for now</button><div id="pjProfMsg" style="font-size:13px"></div></div>';
    document.body.appendChild(box);
    document.getElementById('pjProfSkip').onclick=function(){localStorage.setItem('pjProfileAsked_'+user.id,'1');box.remove();};
    document.getElementById('pjProfSave').onclick=async function(){
      var phone=document.getElementById('pjProfPhone').value.trim();
      var address=document.getElementById('pjProfAddr').value.trim();
      var msg=document.getElementById('pjProfMsg');
      if(!phone||!address){msg.style.color='#c00';msg.textContent='Please fill both.';return;}
      var up=await auth.supabase.from('profiles').upsert({id:user.id,email:user.email,phone:phone,address:address});
      if(up.error){msg.style.color='#c00';msg.textContent=up.error.message;return;}
      localStorage.setItem('pjProfileAsked_'+user.id,'1');box.remove();
    };
  }
  setTimeout(check,2000);setInterval(check,8000);
})();
