(function(){
var SEL='.bnd-ov,.evx-ov,.azb-ov,#azev-ov',s=null,parked=[];
function sideways(e,top){for(;e&&e!==top;e=e.parentElement){if(/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName))return true;
  if(e.scrollWidth>e.clientWidth+5&&/auto|scroll/.test(getComputedStyle(e).overflowX))return true}return false}
function move(o,x){o.style.setProperty('transform','translateX('+x+')','important')}
function back(p){p.o.style.transition='transform .25s';p.o.style.removeProperty('visibility');move(p.o,'0px');
  setTimeout(function(){p.o.style.removeProperty('transform')},260);document.body.style.overflow=p.lock;drop(p)}
function drop(p){p.tab.remove();parked.splice(parked.indexOf(p),1)}
function park(o){var p={o:o,lock:document.body.style.overflow},t=p.tab=document.createElement('button');
  o.style.transition='transform .25s';move(o,'100%');setTimeout(function(){if(parked.indexOf(p)>=0)o.style.setProperty('visibility','hidden','important')},260);
  document.body.style.overflow='';t.type='button';t.textContent='◀';t.setAttribute('aria-label','Return to the screen you slid away');
  t.style.cssText='position:fixed;right:0;top:'+(45+parked.length*9)+'%;z-index:2147483000;width:34px;height:56px;border:0;border-radius:14px 0 0 14px;background:#1684ff;color:#fff;font-size:16px';
  t.onclick=function(){back(p)};document.body.appendChild(t);parked.push(p)}
document.addEventListener('touchstart',function(e){s=null;var o=e.target.closest&&e.target.closest(SEL);
  if(!o||e.touches.length>1||sideways(e.target,o))return;s={o:o,x:e.touches[0].clientX,y:e.touches[0].clientY,on:false,dx:0}},{passive:true});
document.addEventListener('touchmove',function(e){if(!s)return;var dx=e.touches[0].clientX-s.x,dy=e.touches[0].clientY-s.y;
  if(!s.on){if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){s=null;return}if(dx<15||dx<Math.abs(dy)*1.5)return;s.on=true;s.o.style.transition='none'}
  e.preventDefault();s.dx=Math.max(0,dx);move(s.o,s.dx+'px')},{passive:false});
function end(){if(!s||!s.on){s=null;return}var o=s.o;if(s.dx>90)park(o);else{o.style.transition='transform .2s';move(o,'0px');setTimeout(function(){o.style.removeProperty('transform')},210)}s=null}
document.addEventListener('touchend',end);document.addEventListener('touchcancel',end);
setInterval(function(){parked.slice().forEach(function(p){if(!p.o.isConnected||getComputedStyle(p.o).display==='none'){p.o.style.removeProperty('transform');p.o.style.removeProperty('visibility');drop(p)}})},700);
})();
