/* pull down to refresh, installed app only */
(function(){
  var installed=matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone||(window.Capacitor&&Capacitor.isNativePlatform());
  if(!installed||window.azPull)return;window.azPull=1;
  var D=document,media=[],play=HTMLMediaElement.prototype.play,x,y,on=false,dist=0,tip,busy=false,NEED=120;
  HTMLMediaElement.prototype.play=function(){if(media.indexOf(this)<0)media.push(this);return play.apply(this,arguments)};
  var css=D.createElement('style');css.textContent='html,body{overscroll-behavior-y:contain}@keyframes azspin{to{transform:rotate(360deg)}}';D.documentElement.appendChild(css);
  function playing(){return media.concat([].slice.call(D.querySelectorAll('audio,video'))).some(function(m){return!m.paused&&!m.muted})}
  /* only start where a downward drag is not already used for something else */
  function free(el,top){
    if((window.scrollY||D.documentElement.scrollTop||(D.body&&D.body.scrollTop))>0)return false;
    for(;el&&el.nodeType===1&&el!==D.documentElement;el=el.parentNode||el.host){
      var s=getComputedStyle(el),tag=el.tagName.toLowerCase();
      if(/^(input|textarea|select)$/.test(tag)||el.isContentEditable||el.draggable&&tag!=='img'&&tag!=='a')return false;
      if(el!==D.body&&/(auto|scroll)/.test(s.overflowY)&&el.scrollHeight>el.clientHeight+1&&(el.scrollTop>0||s.flexDirection==='column-reverse'))return false;
      if(top>70&&(s.touchAction==='none'||tag==='canvas'||s.cursor==='pointer'&&el.ownerSVGElement))return false}
    return true}
  function show(text){
    var busyNow=/^Refreshing/.test(text);
    if(!tip){tip=D.createElement('div');tip.setAttribute('role','status');tip.style.cssText='position:fixed;left:50%;top:env(safe-area-inset-top,0px);z-index:2147483647;pointer-events:none;width:32px;height:32px;box-sizing:border-box;padding:7px;border-radius:50%;background:#071226;box-shadow:0 3px 10px #0008';
      var ring=D.createElement('span');ring.style.cssText='display:block;width:18px;height:18px;box-sizing:border-box;border-radius:50%;border:2.5px solid #35d6ff;border-top-color:transparent';tip.appendChild(ring);D.documentElement.appendChild(tip)}
    tip.setAttribute('aria-label',text.replace(/^\W+/,''));
    tip.firstChild.style.transform='rotate('+dist*3+'deg)';tip.firstChild.style.animation=busyNow?'azspin .7s linear infinite':'none';
    tip.style.transform='translate(-50%,'+(Math.min(dist,NEED+20)*.6-30)+'px)';tip.style.display='block'}
  function hide(){on=false;dist=0;if(tip)tip.style.display='none'}
  function reload(){var done=false;function go(){if(done)return;done=true;location.reload()}
    setTimeout(go,4000);
    if(!navigator.serviceWorker||!navigator.onLine)return go();
    navigator.serviceWorker.getRegistration().then(function(r){if(!r)return go();return r.update().then(function(){var w=r.installing||r.waiting;if(!w)return go();w.addEventListener('statechange',function(){if(w.state==='activated'||w.state==='redundant')go()})})}).catch(go)}
  addEventListener('touchstart',function(e){hide();if(busy||e.touches.length!==1)return;var t=e.touches[0];x=t.clientX;y=t.clientY;on=free(e.composedPath()[0],y)},{passive:true,capture:true});
  addEventListener('touchmove',function(e){if(!on)return;if(e.touches.length!==1)return hide();var t=e.touches[0],dy=t.clientY-y,dx=Math.abs(t.clientX-x);
    if(!dist&&(dy<0||dx>Math.max(12,dy)))return hide();
    if(dy<14&&!dist)return;
    dist=Math.max(1,dy);if(e.cancelable)e.preventDefault();show(dist>NEED?'\u21bb Release to refresh':'\u2193 Pull to refresh')},{passive:false,capture:true});
  addEventListener('touchend',function(){var go=on&&dist>NEED;hide();if(!go)return;
    if(playing()&&!confirm('Refreshing will stop the music. Refresh now?'))return;
    busy=true;dist=NEED;show('Refreshing\u2026');reload()},{passive:true,capture:true});
  addEventListener('touchcancel',hide,{passive:true,capture:true});
})();
