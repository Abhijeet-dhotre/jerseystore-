
(function(){
  function makeDrop(inputId,label){
    var input=document.getElementById(inputId);if(!input||input.dataset.dropDone)return;
    input.dataset.dropDone='1';input.style.display='none';
    var zone=document.createElement('div');zone.className='pj-drop';zone.id=inputId+'Drop';
    zone.innerHTML='<div class="pj-drop-thumbs"></div><div class="pj-drop-txt">Drag & drop '+label+' here</div><div class="pj-drop-sub">or click to choose</div>';
    input.after(zone);
    zone.addEventListener('click',function(){input.click();});
    ['dragover','dragenter'].forEach(function(ev){zone.addEventListener(ev,function(e){e.preventDefault();zone.classList.add('drag');});});
    ['dragleave','drop'].forEach(function(ev){zone.addEventListener(ev,function(e){e.preventDefault();zone.classList.remove('drag');});});
    zone.addEventListener('drop',function(e){
      var files=e.dataTransfer.files;if(!files.length)return;
      var dt=new DataTransfer();
      Array.from(files).forEach(function(f){if(f.type.indexOf('image')===0)dt.items.add(f);});
      input.files=dt.files;input.dispatchEvent(new Event('change'));showFiles();
    });
    function showFiles(){
      var box=zone.querySelector('.pj-drop-thumbs');box.innerHTML='';
      Array.from(input.files).forEach(function(f){
        var img=document.createElement('img');img.src=URL.createObjectURL(f);box.appendChild(img);
      });
      if(input.files.length)zone.querySelector('.pj-drop-txt').textContent=input.files.length+' image(s) selected — drop to replace';
    }
    input.addEventListener('change',showFiles);
    zone._showUrls=function(urls){
      var box=zone.querySelector('.pj-drop-thumbs');box.innerHTML='';
      (urls||[]).filter(Boolean).forEach(function(u){var img=document.createElement('img');img.src=u;box.appendChild(img);});
      if(urls&&urls.length)zone.querySelector('.pj-drop-txt').textContent='Current image — drop new to replace';
    };
  }
  function init(){
    makeDrop('pjCatImgFront','front photo');
    makeDrop('pjCatImgDetail','back photo');
    makeDrop('pjCatPreviewImgs','preview images');
  }
  init();setTimeout(init,1000);
  // show current images on edit
  document.addEventListener('click',function(e){
    var btn=e.target.closest&&e.target.closest('button');
    if(!btn||btn.textContent.trim()!=='Edit')return;
    var row=btn.closest('#pjaProductsList > *,#pjaExistingList > *');
    setTimeout(function(){
      var title=document.getElementById('pjCatTitle').value.trim();
      var auth=window.PereiraAuth;
      var front=document.getElementById('pjCatImgFrontDrop');
      var back=document.getElementById('pjCatImgDetailDrop');
      var prev=document.getElementById('pjCatPreviewImgsDrop');
      if(row&&row.closest('#pjaExistingList')){
        var img=row.querySelector('img');
        if(img&&front)front._showUrls([img.src]);
        return;
      }
      if(auth&&auth.supabase&&title){
        auth.supabase.from('products').select('*').ilike('title',title).limit(1).then(function(r){
          if(r.data&&r.data.length){var p=r.data[0];
            if(front)front._showUrls([p.img_front_url]);
            if(back)back._showUrls([p.img_back_url]);
            if(prev)prev._showUrls(p.preview_images||[]);
          }
        });
      }
    },600);
  },true);
})();
