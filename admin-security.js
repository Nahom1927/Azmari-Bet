function azEsc(v){return String(v).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
(function(){
window.__azLockout='<div id="az-lockout" style="position:fixed;inset:0;z-index:2000000;background:#0b1420;display:flex;align-items:center;justify-content:center">\n<svg width="320" viewBox="0 0 380 330" role="img"><title>Access locked</title><style>.wob{transform-origin:190px 150px;animation:wob .35s ease-in-out infinite alternate}.blink{animation:blk 2.4s steps(1) infinite}.spark{animation:spin 1.2s linear infinite;transform-origin:190px 150px}.legL{transform-origin:170px 215px;animation:legL .3s ease-in-out infinite alternate}.legR{transform-origin:210px 215px;animation:legR .3s ease-in-out infinite alternate}.armL{transform-origin:155px 150px;animation:armL .3s ease-in-out infinite alternate}.hand{transform-origin:150px 175px;animation:hand .25s ease-in-out infinite alternate}@keyframes wob{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}@keyframes blk{0%,92%,100%{opacity:1}95%{opacity:0}}@keyframes spin{to{transform:rotate(360deg)}}@keyframes legL{from{transform:rotate(-14deg)}to{transform:rotate(14deg)}}@keyframes legR{from{transform:rotate(14deg)}to{transform:rotate(-14deg)}}@keyframes armL{from{transform:rotate(-15deg)}to{transform:rotate(15deg)}}@keyframes hand{from{transform:rotate(-20deg)}to{transform:rotate(20deg)}}</style><rect x="30" y="20" width="320" height="290" rx="10" fill="#0b1420"/><g class="spark" opacity="0.5"><path d="M190 55v12M190 245v12M105 150h12M263 150h12M131 95l8 8M249 95l-8 8M131 205l8-8M249 205l8-8" stroke="#ffd166" stroke-width="3" stroke-linecap="round"/></g><g class="legL"><rect x="163" y="207" width="12" height="32" rx="6" fill="#b32424"/><ellipse cx="169" cy="244" rx="14" ry="7" fill="#7a1b1b"/></g><g class="legR"><rect x="205" y="207" width="12" height="32" rx="6" fill="#b32424"/><ellipse cx="211" cy="244" rx="14" ry="7" fill="#7a1b1b"/></g><rect x="226" y="140" width="14" height="38" rx="7" fill="#e5383b"/><circle cx="233" cy="183" r="10" fill="#f2c29b"/><g class="wob"><path d="M190 70L245 88V130Q245 185 190 212Q135 185 135 130V88Z" fill="#e5383b"/><circle cx="172" cy="128" r="9" fill="#fff"/><circle cx="208" cy="128" r="9" fill="#fff"/><g class="blink"><circle cx="172" cy="128" r="4" fill="#111"/><circle cx="208" cy="128" r="4" fill="#111"/></g><path d="M170 150q20 18 40 0" fill="none" stroke="#111" stroke-width="4" stroke-linecap="round"/></g><g class="armL"><rect x="137" y="140" width="16" height="38" rx="8" fill="#e5383b"/></g><g class="hand"><circle cx="150" cy="176" r="13" fill="#f2c29b"/><rect x="146" y="155" width="7" height="20" rx="3.5" fill="#f2c29b"/><rect x="155" y="152" width="7" height="23" rx="3.5" fill="#f2c29b"/><rect x="164" y="155" width="7" height="20" rx="3.5" fill="#f2c29b"/><rect x="138" y="160" width="7" height="16" rx="3.5" fill="#f2c29b"/></g><text x="190" y="267" text-anchor="middle" style="font:500 20px sans-serif;fill:#fff">Nice try!</text><text x="190" y="292" text-anchor="middle" style="font:400 13px sans-serif;fill:#8d99ae">Too many tries. Locked for 15 minutes.</text></svg></div>';
function sb(){for(var k in window){try{var v=window[k];if(v&&typeof v.rpc==='function'&&v.auth&&typeof v.auth.getSession==='function')return v}catch(e){}}return null}
var client=null;function ready(cb){if(client){cb();return}var n=0,w=setInterval(function(){client=sb();if(client||++n>60){clearInterval(w);if(client)cb()}},500)}
var origFetch=window.fetch;
window.fetch=function(url,opts){return origFetch.apply(this,arguments).then(function(res){
  try{var u=(typeof url==='string'?url:url.url)||'';
    if(false){var email='';try{email=(JSON.parse((opts&&opts.body)||'{}').email)||''}catch(e){}
      ready(function(){client.rpc('az_intrusion_log',{p_kind:'admin-login-failed',p_actor:email,p_info:location.pathname})})}
  }catch(e){}return res})};
function wrapOne(c){
  if(!c||!c.auth||!c.auth.signInWithPassword||c.auth.signInWithPassword.__azwrapped)return;
  var orig=c.auth.signInWithPassword.bind(c.auth);
  var wrapped=function(creds){
    return c.rpc('az_login_check',{p_email:(creds&&creds.email)||''}).then(function(ok){
      if(ok&&ok.data===false){
        var d=document.createElement('div');d.innerHTML=window.__azLockout;document.body.appendChild(d.firstChild);
        return {data:{session:null,user:null},error:{message:'Locked'}}}
      return orig(creds).then(function(r){
        if(r&&r.error){c.rpc('az_intrusion_log',{p_kind:'admin-login-failed',p_actor:(creds&&creds.email)||'',p_info:location.pathname}).catch(function(){})}
        return r})});
  };
  wrapped.__azwrapped=true;c.auth.signInWithPassword=wrapped;
}
function scanAndWrap(){
  for(var k in window){try{var v=window[k];if(v&&typeof v.rpc==='function'&&v.auth&&typeof v.auth.getSession==='function')wrapOne(v)}catch(e){}}
}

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
    row.innerHTML='<div><b>'+azEsc(x.kind||'')+'</b> '+new Date(x.created_at).toLocaleString()+'</div><div>who: '+azEsc(x.actor||'-')+'</div><div>ip: '+azEsc(x.ip||'-')+'</div><div>device: '+azEsc(x.device||'-')+'</div><div class="az-loc">location: looking up...</div>';
    panel.appendChild(row);geo(x.ip,function(loc){row.querySelector('.az-loc').textContent='location: '+(loc||'unknown')})})}
bell.onclick=function(){var open=panel.style.display==='block';panel.style.display=open?'none':'block';
  if(!open)ready(function(){client.rpc('az_intrusion_list').then(function(r){if(!r.error)renderList(r.data||[])})})};
setTimeout(poll,4000);setInterval(poll,20000);
})();