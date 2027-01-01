(function(){
  var deferred=null,btn=null;
  function mk(){
    btn=document.createElement('button');btn.id='az-install-btn';btn.textContent='Install app';
    btn.style.cssText='position:fixed;right:14px;bottom:18px;z-index:999998;padding:10px 16px;border:0;border-radius:24px;background:#0a84ff;color:#fff;font:600 14px -apple-system,Arial,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.4);display:none';
    btn.onclick=function(){btn.style.display='none';if(deferred){deferred.prompt();deferred=null}};
    document.body.appendChild(btn)}
  window.addEventListener('beforeinstallprompt',function(e){
    e.preventDefault();deferred=e;if(!btn)mk();btn.style.display='block'});
  window.addEventListener('appinstalled',function(){if(btn)btn.style.display='none';deferred=null});
})();