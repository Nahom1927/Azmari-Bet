(function(){
  var PUB='BEd5Wj2KWIHo1sTOUF6TSbvSXAjZPtDWmI1Q6F_PmI5u1Dvey89iWvSK2gkA7IleMh8L2xvUB8y2wWVbcvzKF6o',btn;
  function c(){return window.azSupabase}
  function save(){navigator.serviceWorker.ready.then(function(r){
    var k=Uint8Array.from(atob(PUB.replace(/-/g,'+').replace(/_/g,'/')),function(x){return x.charCodeAt(0)});
    return r.pushManager.getSubscription().then(function(s){return s||r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:k})})
  }).then(function(s){return c().rpc('az_push_save',{p_sub:s.toJSON()})}).catch(function(e){console.warn(e)})}
  function tick(){if(!c())return;c().auth.getSession().then(function(x){
    if(!x.data.session)return;
    c().rpc('az_badge').then(function(r){if(r.error||!navigator.setAppBadge)return;
      (r.data?navigator.setAppBadge(r.data):navigator.clearAppBadge()).catch(function(){})});
    if(!('serviceWorker' in navigator)||!('PushManager' in window)||!window.Notification)return;
    if(Notification.permission==='granted')save();
    else if(Notification.permission==='default'&&!btn){
      btn=document.createElement('button');btn.textContent='🔔 Turn on alerts';
      btn.style.cssText='position:fixed;left:12px;bottom:90px;z-index:99999;padding:10px 14px;border:0;border-radius:20px;background:#0a84ff;color:#fff';
      btn.onclick=function(){btn.remove();Notification.requestPermission().then(function(p){if(p==='granted')save()})};
      document.body.appendChild(btn)}
  })}
  setTimeout(tick,4000);setInterval(tick,60000);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)tick()});
})();
