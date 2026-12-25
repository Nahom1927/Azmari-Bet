/* AZKARAOKE: lyric card for the listener's MP3 songs. Lyrics stay on this device. */
(function(){
var D=document,mp,name="",lines=[],hidden=false,box,key=function(){return"azk:"+name};
function el(t,c,x){var e=D.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}
function btn(x,f){var b=el("button","",x);b.type="button";b.onclick=f;return b}
function parse(t){var o=[];t.split("\n").forEach(function(l){var m=l.match(/^\s*\[(\d+):(\d+(?:\.\d+)?)\](.*)/);if(m)o.push({t:m[1]*60+ +m[2],x:m[3].trim()})});return o.sort(function(a,b){return a.t-b.t})}
var css=el("style");css.textContent=".azk{position:absolute;left:8px;right:8px;top:8px;z-index:6;border-radius:20px;padding:10px;text-align:center;color:#fff;background:rgba(3,14,40,.88);border:1px solid #38c6ff;box-shadow:0 0 18px #1e7dff88}.azk.mini{left:auto;background:none;border:0;box-shadow:none;top:52px}.azk p{margin:6px 0;opacity:.55;min-height:1.3em}.azk .now{opacity:1;font-size:22px;font-weight:700}.azk .now span{background:linear-gradient(var(--d,90deg),#22e0ff var(--p),#fff var(--p));-webkit-background-clip:text;background-clip:text;color:transparent}.azk button,.azke button{margin:4px;padding:8px 12px;border-radius:14px;border:1px solid #38c6ff;background:#0a2260;color:#fff}.azk:fullscreen{display:flex;flex-direction:column;justify-content:center;background:#030e28}.azk:fullscreen .now{font-size:40px}.azke{position:fixed;inset:0;z-index:99999;background:#030a1cf5;color:#fff;padding:16px;overflow:auto;text-align:center}.azke textarea{width:100%;height:45vh;background:#04122e;color:#fff;border-radius:14px;padding:10px;box-sizing:border-box}";D.head.appendChild(css);
/* vocal fader: removes sound that sits in the centre of a stereo mix, keeps the bass */
var ac,dry,wet,amount=0;
function vocals(v){amount=v;
 if(!ac){var C=window.AudioContext||window.webkitAudioContext;if(!C||!v)return;ac=new C();
  var src=ac.createMediaElementSource(mp),sp=ac.createChannelSplitter(2),inv=ac.createGain(),diff=ac.createGain(),low=ac.createBiquadFilter();
  dry=ac.createGain();wet=ac.createGain();wet.gain.value=0;inv.gain.value=-1;low.type="lowpass";low.frequency.value=160;
  var st=ac.createGain();st.channelCount=2;st.channelCountMode="explicit";src.connect(st);
  st.connect(dry).connect(ac.destination);st.connect(sp);sp.connect(diff,0);sp.connect(inv,1);inv.connect(diff);diff.connect(wet);st.connect(low).connect(wet);wet.connect(ac.destination);
  mp.addEventListener("play",function(){ac.resume()})}
 ac.resume();dry.gain.setTargetAtTime(1-v,ac.currentTime,.15);wet.gain.setTargetAtTime(v,ac.currentTime,.15)}
/* speech-to-text in the browser (Whisper). The song is not uploaded. */
var asr,busy=false,LANG={"አማርኛ Amharic":"amharic","English":"english","العربية Arabic":"arabic","Soomaali":"somali","Français":"french","Español":"spanish","中文":"chinese"};
async function generate(lang,say){
 var url=mp.src;say("Downloading the speech tool (large the first time, use Wi-Fi)…");
 if(!asr){var T=await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1");asr=await T.pipeline("automatic-speech-recognition","Xenova/whisper-base",{dtype:"q8"})}
 say("Listening to the song… this can take several minutes. Keep this page open.");
 var buf=await(await fetch(url)).arrayBuffer(),C=window.AudioContext||window.webkitAudioContext,c=new C({sampleRate:16000}),a=await c.decodeAudioData(buf);c.close();
 var d=a.getChannelData(0),r=await asr(d,{language:lang,task:"transcribe",return_timestamps:true,chunk_length_s:30,stride_length_s:5});
 return(r.chunks||[]).filter(function(k){return k.text.trim()}).map(function(k){var t=k.timestamp[0]||0,m=Math.floor(t/60);return"["+m+":"+(t-m*60).toFixed(2)+"]"+k.text.trim()}).join("\n")}
function editor(){
 var w=el("div","azke"),a=el("textarea"),msg=el("p","","Paste the words, one line per row. Then press Start timing."),rows,i,out;
 w.setAttribute("data-no-i18n","");a.dir="auto";a.value=localStorage.getItem(key())||"";
 var tap=btn("Tap when this line starts",function(){var s=mp.currentTime,m=Math.floor(s/60);out.push("["+m+":"+(s-m*60).toFixed(2)+"]"+rows[i++]);
  if(i<rows.length)msg.textContent=rows[i];else{a.value=out.join("\n");tap.hidden=true;msg.textContent="Done. Press Save."}});tap.hidden=true;
 var sel=el("select");Object.keys(LANG).forEach(function(k){var o=el("option","",k);o.value=LANG[k];sel.appendChild(o)});
 var gen=btn("✨ Generate from song",async function(){if(busy)return;busy=true;var song=name;
  try{var t=await generate(sel.value,function(x){msg.textContent=x});if(song!==name)msg.textContent="The song changed. Close and try again.";else if(t){a.value=t;msg.textContent="Check and correct the words, then press Save."}else msg.textContent="No words were recognised."}
  catch(e){msg.textContent="Could not generate on this device: "+e.message}busy=false});
 w.append(el("h3","",name),msg,sel,gen,a,tap,el("br"),
  btn("Start timing",function(){rows=a.value.split("\n").map(function(l){return l.replace(/^\s*\[[\d:.]+\]/,"").trim()}).filter(Boolean);if(!rows.length)return;i=0;out=[];msg.textContent=rows[0];tap.hidden=false;mp.currentTime=0;mp.play()}),
  btn("Save",function(){if(!parse(a.value).length){msg.textContent="Time the lines first (or paste an LRC file).";return}try{localStorage.setItem(key(),a.value)}catch(e){msg.textContent="Could not save on this device.";return}w.remove();load()}),
  btn("Close",function(){w.remove()}));
 D.body.appendChild(w)}
function fader(){var l=el("label","azkv","🎙 Vocal remover "),r=el("input");r.type="range";r.min=0;r.max=100;r.value=amount*100;r.oninput=function(){vocals(r.value/100)};l.appendChild(r);return l}
function load(){var t="";try{t=localStorage.getItem(key())||""}catch(e){}lines=parse(t);hidden=false;draw()}
function draw(){
 if(box)box.remove();box=el("div","azk");box.setAttribute("data-no-i18n","");
 if(!lines.length||hidden){box.className+=" mini";box.append(btn(lines.length?"🎤 Show lyrics":"🎤 Add lyrics",function(){if(lines.length){hidden=false;draw()}else editor()}))}
 box.appendChild(fader());
 if(!lines.length||hidden){}else{["prev","now","next"].forEach(function(c){var p=el("p",c);p.dir="auto";p.appendChild(el("span"));box.appendChild(p)});
  box.append(btn("⛶",function(){D.fullscreenElement?D.exitFullscreen():box.requestFullscreen&&box.requestFullscreen()}),btn("✎",editor),btn("✕",function(){hidden=true;draw()}))}
}
var intro=el("div","azk mini");intro.setAttribute("data-no-i18n","");intro.style.cssText="position:static;margin-top:8px;padding:0";
intro.appendChild(btn("🎤 Lyrics + vocal remover",function(){var f=D.querySelector("#am-files");if(f)f.click()}));
function tick(){
 var pn=D.querySelector(".azm-pn");
 if(pn){var idle=!mp||!box||(mp.paused&&(!mp.currentTime||mp.ended));if(idle){if(intro.parentNode!==pn)pn.appendChild(intro)}else intro.remove()}
 if(mp&&box&&pn){
  var off=mp.paused&&(!mp.currentTime||mp.ended);
  if(off){box.remove()}else{if(box.parentNode!==pn)pn.appendChild(box);
   var s=box.querySelectorAll("span");if(s.length){var t=mp.currentTime,n=-1;while(n+1<lines.length&&lines[n+1].t<=t)n++;
    [n-1,n,n+1].forEach(function(j,k){var x=lines[j]?lines[j].x:(k==1?"♪":"");if(s[k].textContent!==x)s[k].textContent=x});
    var a=n<0?0:lines[n].t,b=lines[n+1]?lines[n+1].t:a+5;s[1].style.setProperty("--p",Math.min(100,(t-a)/(b-a||1)*100)+"%");
    s[1].style.setProperty("--d",/^[^A-Za-z\u1200-\u137F]*[\u0590-\u08FF]/.test(s[1].textContent)?"270deg":"90deg")}}}
 requestAnimationFrame(tick)}
css.textContent+=".azkv{display:block;font-size:12px;margin-top:6px}.azkv input{vertical-align:middle;width:120px}";
window.azKara=function(audio,song){mp=audio;if(song!==name||!box){name=song;load()}};
requestAnimationFrame(tick);
})();
