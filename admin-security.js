(function(){
function sb(){for(var k in window){try{var v=window[k];if(v&&typeof v.rpc==='function'&&v.auth&&typeof v.auth.getSession==='function')return v}catch(e){}}return null}
var client=null;function ready(cb){if(client){cb();return}var n=0,w=setInterval(function(){client=sb();if(client||++n>60){clearInterval(w);if(client)cb()}},500)}
var origFetch=window.fetch;
window.fetch=function(url,opts){return origFetch.apply(this,arguments).then(function(res){
  try{var u=(typeof url==='string'?url:url.url)||'';
    if(u.indexOf('/auth/v1/token')!==-1&&!res.ok){var email='';try{email=(JSON.parse((opts&&opts.body)||'{}').email)||''}catch(e){}
      ready(function(){client.rpc('az_intrusion_log',{p_kind:'admin-login-failed',p_actor:email,p_info:location.pathname})})}
  }catch(e){}return res})};
ready(function(){
  if(client.auth&&client.auth.signInWithPassword&&!client.auth.signInWithPassword.__azwrapped){
    var orig=client.auth.signInWithPassword.bind(client.auth);
    var wrapped=function(creds){return orig(creds).then(function(r){
      if(r&&r.error){client.rpc('az_intrusion_log',{p_kind:'admin-login-failed',p_actor:(creds&&creds.email)||'',p_info:location.pathname}).catch(function(){})}
      return r})};
    wrapped.__azwrapped=true;client.auth.signInWithPassword=wrapped}
});
var bell=document.createElement('button');bell.textContent='\ud83d\udd14';bell.setAttribute('aria-label','Security alerts');
bell.style.cssText='position:fixed;right:14px;top:14px;z-index:999999;width:44px;height:44px;border-radius:50%;border:0;background:#1b2636;color:#fff;font-size:20px;box-shadow:0 2px 8px rgba(0,0,0,.4)';
var badge=document.createElement('span');
badge.style.cssText='position:fixed;right:10px;top:10px;z-index:1000000;min-width:18px;height:18px;padding:0 4px;border-radius:9px;background:#e5383b;color:#fff;font:700 11px Arial;display:none;align-items:center;justify-content:center;line-height:18px;text-align:center';
document.body.appendChild(bell);document.body.appendChild(badge);
var panel=document.createElement('div');
panel.style.cssText='position:fixed;right:14px;top:64px;z-index:999999;width:320px;max-height:70vh;overflow:auto;background:#0b1420;color:#fff;border-radius:10px;padding:12px;display:none;box-shadow:0 4px 16px rgba(0,0,0,.5);font:13px Arial';
document.body.appendChild(panel);
function beep(){try{var ctx=new (window.AudioContext||window.webkitAudioContext)();var g=ctx.createGain();g.connect(ctx.destination);g.gain.setValueAtTime(0.15,ctx.currentTime);
  var o=ctx.createOscillator();o.type='square';o.frequency.value=880;o.connect(g);o.start();o.stop(ctx.currentTime+0.18);
  setTimeout(function(){var o2=ctx.createOscillator();o2.type='square';o2.frequency.value=660;o2.connect(g);o2.start();o2.stop(ctx.currentTime+0.18)},200)}catch(e){}}
var lastCount=0;
function poll(){ready(function(){client.rpc('az_intrusion_count').then(function(r){if(r.error)return;var n=r.data||0;
  if(n>0){badge.textContent=n>99?'99+':n;badge.style.display='flex'}else badge.style.display='none';
  if(n>lastCount)beep();lastCount=n})})}
var geoCache={};
function geo(ip,cb){if(!ip||ip==='-'){cb('');return}if(geoCache[ip]){cb(geoCache[ip]);return}
  fetch('https://ipapi.co/'+ip+'/json/').then(function(r){return r.json()}).then(function(d){
    var loc=[d.city,d.country_name].filter(Boolean).join(', ')||'';geoCache[ip]=loc;cb(loc)}).catch(function(){cb('')})}
function renderList(items){panel.innerHTML='';
  var h=document.createElement('div');h.style.cssText='display:flex;justify-content:space-between;margin-bottom:8px';h.innerHTML='<b>Security alerts</b>';
  var mk=document.createElement('button');mk.textContent='Mark all seen';mk.style.cssText='background:#1b2636;color:#fff;border:0;border-radius:6px;padding:4px 8px;font-size:11px';
  mk.onclick=function(){ready(function(){client.rpc('az_intrusion_seen').then(poll)})};h.appendChild(mk);panel.appendChild(h);
  if(!items.length){panel.appendChild(document.createTextNode('No attempts logged.'));return}
  items.forEach(function(x){var row=document.createElement('div');row.style.cssText='border-top:1px solid #243244;padding:6px 0';
    row.innerHTML='<div><b>'+(x.kind||'')+'</b> '+new Date(x.created_at).toLocaleString()+'</div><div>who: '+(x.actor||'-')+'</div><div>ip: '+(x.ip||'-')+'</div><div>device: '+(x.device||'-')+'</div><div class="az-loc">location: looking up...</div>';
    panel.appendChild(row);geo(x.ip,function(loc){row.querySelector('.az-loc').textContent='location: '+(loc||'unknown')})})}
bell.onclick=function(){var open=panel.style.display==='block';panel.style.display=open?'none':'block';
  if(!open)ready(function(){client.rpc('az_intrusion_list').then(function(r){if(!r.error)renderList(r.data||[])})})};
setTimeout(poll,4000);setInterval(poll,20000);
})();