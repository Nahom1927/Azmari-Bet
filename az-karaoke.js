/* AZKARAOKE: lyric card for the listener's MP3 songs. Lyrics stay on this device. */
(function(){
var D=document,mp,name="",lines=[],hidden=false,box,key=function(){return"azk:"+name};
function el(t,c,x){var e=D.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}
function btn(x,f){var b=el("button","",x);b.type="button";b.onclick=f;return b}
function parse(t){var o=[];t.split("\n").forEach(function(l){var m=l.match(/^\s*\[(\d+):(\d+(?:\.\d+)?)\](.*)/);if(m)o.push({t:m[1]*60+ +m[2],x:m[3].trim()})});return o.sort(function(a,b){return a.t-b.t})}
var css=el("style");css.textContent=".azk{position:absolute;left:8px;right:8px;top:8px;z-index:6;border-radius:20px;padding:10px;text-align:center;color:#fff;background:rgba(3,14,40,.88);border:1px solid #38c6ff;box-shadow:0 0 18px #1e7dff88}.azk.mini{left:auto;background:none;border:0;box-shadow:none;top:52px}.azk p{margin:6px 0;opacity:.55;min-height:1.3em}.azk .now{opacity:1;font-size:22px;font-weight:700}.azk .now span{background:linear-gradient(var(--d,90deg),#22e0ff var(--p),#fff var(--p));-webkit-background-clip:text;background-clip:text;color:transparent}.azk button,.azke button{margin:4px;padding:8px 12px;border-radius:14px;border:1px solid #38c6ff;background:#0a2260;color:#fff}.azk:fullscreen{display:flex;flex-direction:column;justify-content:center;background:#030e28}.azk:fullscreen .now{font-size:40px}.azke{position:fixed;inset:0;z-index:99999;background:#030a1cf5;color:#fff;padding:16px;overflow:auto;text-align:center}.azke textarea{width:100%;height:45vh;background:#04122e;color:#fff;border-radius:14px;padding:10px;box-sizing:border-box}";D.head.appendChild(css);
function editor(){
 var w=el("div","azke"),a=el("textarea"),msg=el("p","","Paste the words, one line per row. Then press Start timing."),rows,i,out;
 w.setAttribute("data-no-i18n","");a.dir="auto";a.value=localStorage.getItem(key())||"";
 var tap=btn("Tap when this line starts",function(){var s=mp.currentTime,m=Math.floor(s/60);out.push("["+m+":"+(s-m*60).toFixed(2)+"]"+rows[i++]);
  if(i<rows.length)msg.textContent=rows[i];else{a.value=out.join("\n");tap.hidden=true;msg.textContent="Done. Press Save."}});tap.hidden=true;
 w.append(el("h3","",name),msg,a,tap,el("br"),
  btn("Start timing",function(){rows=a.value.split("\n").map(function(l){return l.replace(/^\s*\[[\d:.]+\]/,"").trim()}).filter(Boolean);if(!rows.length)return;i=0;out=[];msg.textContent=rows[0];tap.hidden=false;mp.currentTime=0;mp.play()}),
  btn("Save",function(){if(!parse(a.value).length){msg.textContent="Time the lines first (or paste an LRC file).";return}try{localStorage.setItem(key(),a.value)}catch(e){msg.textContent="Could not save on this device.";return}w.remove();load()}),
  btn("Close",function(){w.remove()}));
 D.body.appendChild(w)}
function load(){var t="";try{t=localStorage.getItem(key())||""}catch(e){}lines=parse(t);hidden=false;draw()}
function draw(){
 if(box)box.remove();box=el("div","azk");box.setAttribute("data-no-i18n","");
 if(!lines.length||hidden){box.className+=" mini";box.append(btn(lines.length?"🎤 Show lyrics":"🎤 Add lyrics",function(){if(lines.length){hidden=false;draw()}else editor()}))}
 else{["prev","now","next"].forEach(function(c){var p=el("p",c);p.dir="auto";p.appendChild(el("span"));box.appendChild(p)});
  box.append(btn("⛶",function(){D.fullscreenElement?D.exitFullscreen():box.requestFullscreen&&box.requestFullscreen()}),btn("✎",editor),btn("✕",function(){hidden=true;draw()}))}
}
function tick(){
 var pn=D.querySelector(".azm-pn");
 if(mp&&box&&pn){
  var off=mp.paused&&(!mp.currentTime||mp.ended);
  if(off){box.remove()}else{if(box.parentNode!==pn)pn.appendChild(box);
   var s=box.querySelectorAll("span");if(s.length){var t=mp.currentTime,n=-1;while(n+1<lines.length&&lines[n+1].t<=t)n++;
    [n-1,n,n+1].forEach(function(j,k){var x=lines[j]?lines[j].x:(k==1?"♪":"");if(s[k].textContent!==x)s[k].textContent=x});
    var a=n<0?0:lines[n].t,b=lines[n+1]?lines[n+1].t:a+5;s[1].style.setProperty("--p",Math.min(100,(t-a)/(b-a||1)*100)+"%");
    s[1].style.setProperty("--d",/^[^A-Za-z\u1200-\u137F]*[\u0590-\u08FF]/.test(s[1].textContent)?"270deg":"90deg")}}}
 requestAnimationFrame(tick)}
window.azKara=function(audio,song){mp=audio;if(song!==name||!box){name=song;load()}};
requestAnimationFrame(tick);
})();
