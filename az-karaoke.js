/* AZKARAOKE: lyric card for the listener's MP3 songs. Lyrics stay on this device. */
(function(){
var D=document,mp,name="",lines=[],hidden=false,box,key=function(){return"azk:"+name};
function el(t,c,x){var e=D.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}
function btn(x,f){var b=el("button","",x);b.type="button";b.onclick=f;return b}
function parse(t){var o=[];t.split("\n").forEach(function(l){var m=l.match(/^\s*\[(\d+):(\d+(?:\.\d+)?)\](.*)/);if(m)o.push({t:m[1]*60+ +m[2],x:m[3].trim()})});return o.sort(function(a,b){return a.t-b.t})}
var css=el("style");css.textContent=".azk{position:relative;margin-top:10px;border-radius:20px;padding:10px;text-align:center;color:#fff;background:rgba(3,14,40,.88);border:1px solid #38c6ff;box-shadow:0 0 18px #1e7dff88}.azk.mini{background:none;border:0;box-shadow:none}.azk p{margin:6px 0;opacity:.55;min-height:1.3em}.azk .now{opacity:1;font-size:22px;font-weight:700}.azk .now span{background:linear-gradient(var(--d,90deg),#22e0ff var(--p),#fff var(--p));-webkit-background-clip:text;background-clip:text;color:transparent}.azk button,.azke button{margin:4px;padding:8px 12px;border-radius:14px;border:1px solid #38c6ff;background:#0a2260;color:#fff}.azk:fullscreen{display:flex;flex-direction:column;justify-content:center;background:#030e28}.azk:fullscreen .now{font-size:40px}.azke{position:fixed;inset:0;z-index:99999;background:#030a1cf5;color:#fff;padding:16px;overflow:auto;text-align:center}.azke textarea{width:100%;height:45vh;background:#04122e;color:#fff;border-radius:14px;padding:10px;box-sizing:border-box}";D.head.appendChild(css);
/* sound desk: song > repair and noise filters > vocal fader. All runs live on the device. */
var ac,wet,amount=0,fx={},on={repair:false,noise:false};
function graph(){
 if(ac){ac.resume();return true}var C=window.AudioContext||window.webkitAudioContext;if(!C||!mp)return false;ac=new C();
 function f(type,freq,q){var n=ac.createBiquadFilter();n.type=type;n.frequency.value=freq;if(q)n.Q.value=q;return n}
 function g(v){var n=ac.createGain();n.gain.value=v;return n}
 var st=g(1);st.channelCount=2;st.channelCountMode="explicit";ac.createMediaElementSource(mp).connect(st);
 fx={hp:f("highpass",10),hum:f("peaking",50,8),bass:f("lowshelf",110),voice:f("peaking",3000,.8),air:f("highshelf",7500),comp:ac.createDynamicsCompressor(),out:g(1)};
 fx.comp.threshold.value=0;fx.comp.ratio.value=1;
 st.connect(fx.hp).connect(fx.hum).connect(fx.bass).connect(fx.voice).connect(fx.air).connect(fx.comp).connect(fx.out);
 var mono=g(1),mid=g(1);mono.channelCount=1;mono.channelCountMode="explicit";wet=g(0);
 function path(node){[].slice.call(arguments,1).forEach(function(a){node=node.connect(f(a[0],a[1],-3.01))});node.connect(ac.destination)}
 fx.out.connect(mid);fx.out.connect(mono).connect(wet).connect(mid);
 var lo=["lowpass",160],hi=["highpass",7000];path(fx.out,lo,lo);path(fx.out,hi,hi);
 path(mid,["highpass",160],["highpass",160],["lowpass",7000],["lowpass",7000]);
 mp.addEventListener("play",function(){ac.resume()});ac.resume();return true}
function set(p,v){p.setTargetAtTime(v,ac.currentTime,.1)}
function apply(){if(!graph())return;var r=on.repair,n=on.noise;
 set(wet.gain,-amount);
 set(fx.hp.frequency,n?70:r?35:10);set(fx.hum.gain,n?-18:0);set(fx.bass.gain,r?5:0);set(fx.voice.gain,r?3:0);
 set(fx.air.gain,n?-10:r?4:0);set(fx.comp.threshold,r?-22:0);set(fx.comp.ratio,r?3:1);set(fx.out.gain,r?1.15:1)}
function vocals(v){amount=+v;apply()}
/* lyrics from the song (Whisper), in a background worker so the player does not freeze */
var worker,jobs={},auto=true,lang="amharic",busy=false,note="";
try{auto=localStorage.getItem("azk_auto")!=="0";lang=localStorage.getItem("azk_lang")||lang}catch(e){}
var LANG={"አማርኛ Amharic":"amharic","English":"english","العربية Arabic":"arabic","Soomaali":"somali","Français":"french","Español":"spanish","中文":"chinese"};
var CODE='var p,line=Promise.resolve();onmessage=function(e){line=line.then(function(){return run(e)})};async function run(e){var id=e.data.id;try{var m=e.data;if(!p){var T=await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1"),files={},cb=function(x){if(x.status!=="progress")return;files[x.file]=[x.loaded,x.total];var a=0,b=0;for(var k in files){a+=files[k][0];b+=files[k][1]}postMessage({dl:Math.floor(a/b*100)})},name="Xenova/whisper-"+m.m,cpu=function(){return T.pipeline("automatic-speech-recognition",name,{dtype:"q8",progress_callback:cb})};p=m.gpu?T.pipeline("automatic-speech-recognition",name,{device:"webgpu",dtype:{encoder_model:"fp32",decoder_model_merged:"q4"},progress_callback:cb}).catch(cpu):cpu()}var asr=await p,r=await asr(m.d,{language:m.l,task:"transcribe",return_timestamps:true,no_repeat_ngram_size:3,max_new_tokens:160});postMessage({id:id,segs:r.chunks||[]})}catch(x){p=null;postMessage({id:id,e:x.message})}}';
function status(x){note=x;D.querySelectorAll(".azk-note,.azk-msg").forEach(function(e){e.textContent=x})}
var fast=true,pool=[],stop;
function lrc(r){var o=[];r.forEach(function(k){var w=k.text.trim().split(/\s+/),all=w.join(" ").length,done=0;if(!all)return;var n=Math.ceil(w.length/7),size=Math.ceil(w.length/n);
 for(var i=0;i<w.length;i+=size){var x=w.slice(i,i+size).join(" "),t=k.t+(k.end-k.t)*done/all,m=Math.floor(t/60);done+=x.length+1;o.push("["+m+":"+(t-m*60).toFixed(2)+"]"+x)}});return o.join("\n")}
var job=0,saved=false;
function cancel(){job++;if(stop)stop(Error("cancelled"))}
function drop(){pool.forEach(function(w){w.terminate()});pool=[]}
/* split at quiet spots, skipping silence */
function split(d){var out=[],step=30*16000;for(var i=0,end;i<d.length;i=end){end=Math.min(i+step,d.length);
  if(end<d.length){var best=1e9,at=end;for(var q=i+22*16000;q<i+step-3200;q+=1600){var en=0;for(var z=q;z<q+3200;z+=8)en+=d[z]*d[z];if(en<best){best=en;at=q+1600}}end=at}
  var sum=0,c=0;for(var j=i;j<end;j+=16){sum+=d[j]*d[j];c++}if(sum/c>0.00002)out.push({from:i,to:end})}return out}
async function generate(url,l,part){var song=name;
 var buf=await(await fetch(url)).arrayBuffer(),C=window.AudioContext||window.webkitAudioContext,c=new C({sampleRate:16000}),a=await c.decodeAudioData(buf);c.close();
 var O=window.OfflineAudioContext||window.webkitOfflineAudioContext,o=new O(1,a.length,16000),sr=o.createBufferSource(),h=o.createBiquadFilter();sr.buffer=a;h.type="highpass";h.frequency.value=120;sr.connect(h).connect(o.destination);sr.start();a=await o.startRendering();
 var d=a.getChannelData(0),parts=split(d),gpu=false;try{gpu=!!(navigator.gpu&&await navigator.gpu.requestAdapter())}catch(e){}
 if(song!==name)throw Error("cancelled");if(!parts.length)return"";
 /* graphics chip: one worker. Otherwise several side by side, fewer on small devices */
 var n=gpu?1:Math.min(parts.length,(navigator.deviceMemory||8)<6?2:4,Math.max(1,(navigator.hardwareConcurrency||4)>>1)),model=fast?(gpu?"base":"tiny"):"small";
 while(pool.length<n)pool.push(new Worker(URL.createObjectURL(new Blob([CODE],{type:"text/javascript"})),{type:"module"}));
 if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});
 try{var keys=await(await caches.open("transformers-cache")).keys();saved=keys.some(function(k){return k.url.indexOf("whisper-"+model+"/")>-1&&/decoder.*onnx/.test(k.url)})}catch(e){}
 var id=++job,began=Date.now(),segs=[],next=0,done=0;status("✨ Writing lyrics 0%");
 await new Promise(function(ok,no){stop=no;pool.slice(0,n).forEach(function(w){var q;
   function give(){if(next>=parts.length)return;q=parts[next++];var x=d.slice(q.from,q.to);w.postMessage({d:x,l:l,m:model,gpu:gpu,id:id},[x.buffer])}
   w.onerror=function(){drop();no(Error("speech tool did not load"))};
   w.onmessage=function(e){var m=e.data;if(m.id!==undefined&&m.id!==id)return;if(m.e){no(Error(m.e));drop();return}if(!m.segs){if(!done)status((saved?"⏳ Loading saved speech tool ":"⬇ Downloading speech tool (first time only) ")+m.dl+"%");return}
    var base=q.from/16000,len=(q.to-q.from)/16000;m.segs.forEach(function(k){var s0=k.timestamp[0]||0;segs.push({text:k.text,t:base+s0,end:base+(k.timestamp[1]||Math.min(s0+6,len))})});
    segs.sort(function(x,y){return x.t-y.t});if(part)part(lrc(segs));status("✨ Writing lyrics "+Math.floor(++done/parts.length*100)+"% · "+Math.round((Date.now()-began)/1000)+" s");
    if(done===parts.length)ok();else give()};
   give()})});
 return lrc(segs)}
async function autoRun(){
 if(!auto||busy||lines.length||(navigator.connection&&navigator.connection.saveData))return;
 busy=true;var song=name;note="✨ Starting lyrics 0%";draw();
 try{var t=await generate(mp.src,lang,function(x){if(song!==name||!x)return;var first=!lines.length;lines=parse(x);if(first)draw()});if(t){localStorage.setItem("azk:"+song,t);note="Auto lyrics may have mistakes. Tap ✎ to fix."}else note="No words recognised"}
 catch(e){note="Lyrics failed: "+e.message}
 busy=false;if(song===name){var n=note;load();note=n;draw()}else{note="";autoRun()}}

function editor(){
 var w=el("div","azke"),a=el("textarea"),msg=el("p","azk-own","Paste the words, one line per row. Then press Start timing."),rows,i,out;
 w.setAttribute("data-no-i18n","");a.dir="auto";a.value=localStorage.getItem(key())||"";
 var tap=btn("Tap when this line starts",function(){var s=mp.currentTime,m=Math.floor(s/60);out.push("["+m+":"+(s-m*60).toFixed(2)+"]"+rows[i++]);
  if(i<rows.length)msg.textContent=rows[i];else{a.value=out.join("\n");tap.hidden=true;msg.textContent="Done. Press Save."}});tap.hidden=true;
 var sel=el("select");Object.keys(LANG).forEach(function(k){var o=el("option","",k);o.value=LANG[k];sel.appendChild(o)});
 sel.value=lang;sel.onchange=function(){lang=sel.value;try{localStorage.setItem("azk_lang",lang)}catch(e){}};
 var gen=btn("✨ Generate from song",async function(){if(busy){msg.textContent="Already writing lyrics. Please wait.";return}busy=true;var song=name;msg.className="azk-msg";msg.textContent="✨ Starting lyrics 0%";
  try{var t=await generate(mp.src,lang);if(song===name&&t){a.value=t;msg.textContent="Check the words, then press Save."}else msg.textContent="No words recognised."}
  catch(e){msg.textContent="Could not generate: "+e.message}busy=false;var m=msg.textContent;msg.className="";msg.textContent=m});
 w.append(el("h3","",name),msg,sel,gen,a,tap,el("br"),
  btn("Start timing",function(){rows=a.value.split("\n").map(function(l){return l.replace(/^\s*\[[\d:.]+\]/,"").trim()}).filter(Boolean);if(!rows.length)return;i=0;out=[];msg.textContent=rows[0];tap.hidden=false;mp.currentTime=0;mp.play()}),
  btn("Save",function(){if(!parse(a.value).length){msg.textContent="Time the lines first (or paste an LRC file).";return}try{localStorage.setItem(key(),a.value)}catch(e){msg.textContent="Could not save on this device.";return}w.remove();load()}),
  btn("Close",function(){w.remove()}));
 D.body.appendChild(w)}
function fader(){var w=el("div","azkv"),l=el("label","","🎙 Vocal remover "),r=el("input"),pc=el("b",""," "+Math.round(amount*100)+"%");r.type="range";r.min=0;r.max=100;r.value=amount*100;r.oninput=function(){vocals(r.value/100);pc.textContent=" "+r.value+"%"};l.append(r,pc);w.append(l);
 function tog(k,x){var b=btn(x+(on[k]?" ✓":""),function(){on[k]=!on[k];apply();b.textContent=x+(on[k]?" ✓":"")});w.append(b)}
 tog("repair","🛠 Repair old song + beat");tog("noise","🔇 Reduce noise");
 w.append(btn("✨ Auto lyrics: "+(auto?"on":"off"),function(){auto=!auto;try{localStorage.setItem("azk_auto",auto?"1":"0")}catch(e){}draw();autoRun()}));
 w.append(btn(fast?"⚡ Fast lyrics":"🎯 Accurate (slower)",function(){fast=!fast;draw()}));
 w.append(el("p","azk-note",note));return w}
function load(){var t="";try{t=localStorage.getItem(key())||""}catch(e){}lines=parse(t);hidden=false;draw()}
function draw(){
 if(box)box.remove();box=el("div","azk");box.setAttribute("data-no-i18n","");
 if(!lines.length||hidden){box.className+=" mini";box.append(btn(lines.length?"🎤 Show lyrics":"🎤 Add lyrics",function(){if(lines.length){hidden=false;draw()}else editor()}))}
 box.appendChild(fader());
 if(!lines.length||hidden){}else{["prev","now","next"].forEach(function(c){var p=el("p",c);p.dir="auto";p.appendChild(el("span"));box.appendChild(p)});
  var row=el("div","azk-row");box.appendChild(row);row.append(btn("⛶",function(){D.fullscreenElement?D.exitFullscreen():box.requestFullscreen&&box.requestFullscreen()}),btn("✎ Fix",editor),btn("↻ Redo",function(){if(busy)return;try{localStorage.removeItem(key())}catch(e){}lines=[];var a=auto;auto=true;autoRun();auto=a}),btn("✕",function(){hidden=true;draw()}))}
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
css.textContent+=".azk-row{display:flex;justify-content:center;gap:6px}.azk-row button{width:auto!important;flex:0 0 auto;margin:0;padding:6px 12px;font-size:13px}.azk:fullscreen{overflow:auto}.azkv{display:block;font-size:12px;margin-top:6px}.azkv input{vertical-align:middle;width:120px}";
window.azKara=function(audio,song){mp=audio;if(song!==name||!box){if(song!==name&&busy)cancel();name=song;note="";load();autoRun()}if(on.repair||on.noise||amount)apply()};
requestAnimationFrame(tick);
})();
