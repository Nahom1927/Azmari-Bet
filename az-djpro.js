new MutationObserver(function(){
  var bar=document.querySelector('#am-root .azm-bar1');
  if(!bar||document.getElementById('azdj-open'))return;
  var b=document.createElement('button');b.type='button';b.id='azdj-open';b.textContent='🎛 NAHI DJ Mixer';
  b.style.cssText='display:block;width:100%;margin:10px 0 0;padding:12px;border-radius:14px;border:1.5px solid #18cfff;background:#061a36;color:#fff;font:800 15px sans-serif;cursor:pointer';
  b.onclick=function(){location.href='nahi-dj-mixer.html?v=15'};
  bar.after(b);
}).observe(document.documentElement,{childList:true,subtree:true});
