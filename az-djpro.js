;(function(){/* azbgplay */
if(!matchMedia('(pointer:coarse)').matches)return;
try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
var list=[];
['AudioContext','webkitAudioContext'].forEach(function(n){var C=window[n];if(!C)return;
  function P(o){var c=new C(o);list.push(c);c.addEventListener('statechange',wake);return c}
  P.prototype=C.prototype;window[n]=P});
function wake(){list.forEach(function(c){if(c.state==='suspended'||c.state==='interrupted')c.resume().catch(function(){})})}
document.addEventListener('visibilitychange',wake);
})();
;(function(){/* azbuffer */if(!matchMedia('(pointer:coarse)').matches)return;['AudioContext','webkitAudioContext'].forEach(function(n){var C=window[n];if(!C)return;function P(o){return new C(Object.assign({latencyHint:'playback'},o))}P.prototype=C.prototype;window[n]=P})})();
/* NAHI DJ Mixer Pro: vector (SVG) controller */
(function(){'use strict';
var D=document,NS='http://www.w3.org/2000/svg',root,svg,ac,M,ch=[],xf=.5,beat=.5,rot=false;
var clamp=function(n,a,b){return Math.max(a,Math.min(b,n))},FX=['ECHO','REVERB','DELAY','FLANGER','FILTER'],COL=['#ff3b3b','#ff9a1f','#ffe11f','#1fd0ff','#3dff5a','#1ff0ff','#2a7bff','#c64bff'];
function G(v){var g=ac.createGain();g.gain.value=v;return g}
function curve(a){var c=new Float32Array(1024),i,x;for(i=0;i<1024;i++){x=i/511.5-1;c[i]=a?(1+a)*x/(1+a*Math.abs(x)):x}return c}
function impulse(){var b=ac.createBuffer(2,ac.sampleRate*2,ac.sampleRate),c,i,d;for(c=0;c<2;c++)for(d=b.getChannelData(c),i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);return b}
function osc(f,depth,to,type){var o=ac.createOscillator(),g=G(depth);o.type=type||'sine';o.frequency.value=f;o.connect(g);g.connect(to);o.start();return g}
/* one effects unit: filter, distortion, then parallel flanger, phaser, delay and reverb */
function unit(out){var u={in:G(1),f:ac.createBiquadFilter(),ws:ac.createWaveShaper(),sum:G(1)};u.f.type='lowpass';u.f.frequency.value=20000;u.in.connect(u.f);u.f.connect(u.ws);u.ws.connect(u.sum);
 var fl=ac.createDelay(.05);fl.delayTime.value=.004;u.flo=ac.createOscillator();u.flo.frequency.value=.5;var fg=G(.003);u.flo.connect(fg);fg.connect(fl.delayTime);u.flo.start();u.fo=ac.createOscillator();u.fo.frequency.value=.5;u.fd=G(0);u.fo.connect(u.fd);u.fd.connect(u.f.detune);u.fo.start();u.fl=G(0);u.ws.connect(fl);fl.connect(u.fl);u.fl.connect(u.sum);
 u.ph=G(0);u.ph.connect(u.sum);
 u.dl=ac.createDelay(8);u.fb=G(.45);u.echo=G(0);u.ws.connect(u.echo);u.echo.connect(u.dl);u.dl.connect(u.fb);u.fb.connect(u.dl);u.dl.connect(u.sum);
 var cv=ac.createConvolver();cv.buffer=impulse();u.rv=G(0);u.ws.connect(u.rv);u.cv=cv;cv.connect(u.sum);u.sum.connect(out);if(matchMedia('(pointer:coarse)').matches){var fd=true,fl=true,dl=true,tm=0;u.azGate=function(){var a=u.fd.gain.value>0,b=u.fl.gain.value>0,c=u.echo.gain.value>0;if(a!==fd){fd=a;if(a)u.fd.connect(u.f.detune);else u.fd.disconnect()}if(b!==fl){fl=b;if(b)u.fl.connect(u.sum);else u.fl.disconnect()}if(c){clearTimeout(tm);tm=0;if(!dl){u.dl.connect(u.sum);dl=true}}else if(dl&&!tm)tm=setTimeout(function(){u.dl.disconnect(u.sum);dl=false;tm=0},8000)};u.azGate()}return u}
/* sync2-grid: fit tempo and first beat over the whole song */
function beatfit(o,lag){var n=o.length,w=new Float32Array(n),i,L,t,x,j,s,best=-1,bl=lag,bo=0,step=.25*lag/n*2,span=lag*.006;
for(i=0;i<n;i++)w[i]=o[i]+.5*((o[i-1]||0)+(o[i+1]||0));
for(L=lag-span;L<=lag+span;L+=step)for(t=0;t<L;t+=1){for(s=0,x=t;x<n-1;x+=L){j=x|0;s+=w[j]+(w[j+1]-w[j])*(x-j)}s/=Math.ceil((n-1-t)/L);if(s>best){best=s;bl=L;bo=t}}
var fine=bo;for(best=-1,t=bo-1;t<=bo+1;t+=.1){for(s=0,x=t<0?t+bl:t;x<n-1;x+=bl){j=x|0;s+=w[j]+(w[j+1]-w[j])*(x-j)}if(s>best){best=s;fine=t<0?t+bl:t}}return[bl,fine]}
function bpm(k,b){var d=b.getChannelData(0),s=Math.floor(b.sampleRate/100),fs=b.sampleRate/s,e=[],i,j,v,L,best=0,lag=50;for(i=0;i+s<d.length;i+=s){for(v=0,j=0;j<s;j+=4)v+=Math.abs(d[i+j]);e.push(v)}var o=e.map(function(x,n){return Math.max(0,x-(e[n-1]||0))});
function ac_(L){var v=0,i;for(i=L;i<o.length;i++)v+=o[i]*o[i-L];return v/Math.max(1,o.length-L)}
for(L=Math.round(fs*.33);L<=Math.round(fs*.85);L++){v=ac_(L)+.5*Math.max(ac_(L-1),ac_(L+1));if(v>best){best=v;lag=L}}
[1,2,4,8,16,32].forEach(function(m){var c=Math.round(lag*m),r=Math.max(2,Math.ceil(m/8)+2),q=0,at=c,x;if(c+r>=o.length)return;for(x=c-r;x<=c+r;x++){v=ac_(x);if(v>q){q=v;at=x}}var a=ac_(at-1),z=ac_(at+1),den=a-2*q+z;lag=(at+(den?.5*(a-z)/den:0))/m});
var off=0,top=-1,t,x,sum;for(t=0;t<lag;t+=.5){for(sum=0,x=t;x<o.length-1;x+=lag)sum+=o[Math.round(x)];if(sum>top){top=sum;off=t}}var g=beatfit(o,lag);k.bpm=60*fs/g[0];k.beat0=g[1]/fs}
/* key-tempo-sync: PITCH moves only the key, TEMPO only the speed */
function shifter(ac){var W=.1,sr=ac.sampleRate,input=ac.createGain(),output=ac.createGain(),dry=ac.createGain(),wet=ac.createGain(),ramp=ac.createBuffer(1,sr,sr),win=ac.createBuffer(1,sr,sr),i;
for(i=0;i<sr;i++){ramp.getChannelData(0)[i]=i/sr;win.getChannelData(0)[i]=Math.sin(Math.PI*i/sr)}
input.connect(dry);dry.connect(output);wet.gain.value=0;var azP=matchMedia('(pointer:coarse)').matches,azL=!azP,azT=0;if(!azP)wet.connect(output);var parts=[0,.5].map(function(ph){var dl=ac.createDelay(1),g=ac.createGain(),depth=ac.createGain(),a=ac.createBufferSource(),b=ac.createBufferSource();g.gain.value=0;depth.gain.value=0;a.buffer=ramp;b.buffer=win;a.loop=b.loop=true;a.connect(depth);depth.connect(dl.delayTime);b.connect(g.gain);input.connect(dl);dl.connect(g);g.connect(wet);var t=ac.currentTime+.02;a.start(t,ph);b.start(t,ph);return{dl:dl,depth:depth,a:a,b:b}});
return{input:input,output:output,set:function(st){var r=Math.pow(2,st/12),on=Math.abs(st)>.05,f=Math.abs(1-r)/W,now=ac.currentTime;dry.gain.setTargetAtTime(on?0:1,now,.02);wet.gain.setTargetAtTime(on?1:0,now,.02);if(azP){clearTimeout(azT);if(on){if(!azL){wet.connect(output);azL=true}}else if(azL)azT=setTimeout(function(){wet.disconnect();azL=false},200)}if(!on)return;parts.forEach(function(q){q.a.playbackRate.setValueAtTime(f,now);q.b.playbackRate.setValueAtTime(f,now);q.depth.gain.setValueAtTime(r>1?-W:W,now);q.dl.delayTime.setValueAtTime(r>1?W+.005:.005,now)})}}}
function syncLamps(){[0,1].forEach(function(d){if(ch[d].syncFace)ch[d].syncFace.setAttribute('fill',ch[d].synced?'#1272d8':'#0b1424');(ch[d].syncBtns||[]).forEach(function(b){lit(b,!!ch[d].synced)})})}
function mult(c,o){return Math.pow(2,Math.round(Math.log(c.bpm*c.base/(o.bpm*o.a.playbackRate))/Math.LN2))}
/* seconds the synced deck is behind (+) or ahead (-) */
function lag(c,o){var d=(o.a.currentTime-o.beat0)*o.bpm/60*mult(c,o)-(c.a.currentTime-c.beat0)*c.bpm/60;d-=Math.round(d);return d*60/c.bpm/c.base}
function align(c){var o=ch[1-c.i];if(!c.synced||c.a.paused||o.a.paused||!c.bpm||!o.bpm)return;c.err=0;c.a.currentTime=Math.max(0,c.a.currentTime+lag(c,o)*c.base)}
var PHONE=matchMedia('(pointer:coarse)').matches;
function speed(c,v){if(Math.abs(c.a.playbackRate-v)>(PHONE?.006:.0012))c.a.playbackRate=v}
/* sync-hold: while SYNC is on, gently speed up or slow down to stay on the beat */
function hold(){[0,1].forEach(function(i){var c=ch[i],o=ch&&ch[1-i];if(!c||!o||!c.synced||c.a.paused||o.a.paused||c.a.seeking||o.a.seeking||c.rev||o.rev||c.ramp||o.ramp||!c.bpm||!o.bpm){if(c){c.off=0;c.err=0;if(c.synced&&!c.ramp&&c.base)speed(c,c.base)}return}
 var e=lag(c,o);c.off=Math.abs(e)>.12?(c.off||0)+1:0;if(c.off>2){c.off=0;align(c);return}
 c.err=(c.err||0)*.7+e*.3;var k=Math.abs(c.err)>(PHONE?.025:.006)?Math.max(-.03,Math.min(.03,c.err*.6)):0;speed(c,c.base*(1+k))})}
setInterval(hold,100);
function wav(q){var n=q.length,c=q.numberOfChannels,v=new DataView(new ArrayBuffer(44+n*c*2)),o=0,i,j,d=[];
 function str(t){for(var x=0;x<t.length;x++)v.setUint8(o++,t.charCodeAt(x))}function u32(x){v.setUint32(o,x,true);o+=4}function u16(x){v.setUint16(o,x,true);o+=2}
 str('RIFF');u32(36+n*c*2);str('WAVEfmt ');u32(16);u16(1);u16(c);u32(q.sampleRate);u32(q.sampleRate*c*2);u16(c*2);u16(16);str('data');u32(n*c*2);
 for(j=0;j<c;j++)d.push(q.getChannelData(j));for(i=0;i<n;i++)for(j=0;j<c;j++){v.setInt16(o,clamp(d[j][i],-1,1)*32767,true);o+=2}return new Blob([v],{type:'audio/wav'})}

function time(t){t=Math.floor(t||0);return ('0'+Math.floor(t/60)).slice(-2)+':'+('0'+t%60).slice(-2)}
function n(t,a,p){var e=D.createElementNS(NS,t),k;for(k in a)e.setAttribute(k,a[k]);(p||svg).appendChild(e);return e}
function box(x,y,w,h,st,fill,r){return n('rect',{x:x,y:y,width:w,height:h,rx:r==null?10:r,fill:fill||'url(#panel)',stroke:st||'#123a66','stroke-width':2})}
function txt(x,y,t,size,fill,anchor){var e=n('text',{x:x,y:y,fill:fill||'#dbefff','font-size':size||13,'font-weight':700,'font-family':'Arial,sans-serif','text-anchor':anchor||'middle','dominant-baseline':'central','pointer-events':'none'});e.textContent=t;return e}
function circ(x,y,r,fill,st,w){return n('circle',{cx:x,cy:y,r:r,fill:fill,stroke:st||'none','stroke-width':w||2})}
function pt(e){var p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())}
function drag(e,move,up){e.style.cursor='pointer';e.onpointerdown=function(v){v.preventDefault();audio();e.setPointerCapture(v.pointerId);var l=pt(v);move(l,0,0,true);e.onpointermove=function(m){var p=pt(m);move(p,p.x-l.x,p.y-l.y);l=p};e.onpointerup=e.onpointercancel=function(){e.onpointermove=null;if(up)up()}}}
function btn(x,y,w,h,label,color,fn,up){var r=box(x-w/2,y-h/2,w,h,color,'#081427',7);txt(x,y,label,label.length>7?11:13);r.style.cursor='pointer';r.onpointerdown=function(){audio();flash(r,color);fn(r)};if(up)r.onpointerup=r.onpointerleave=r.onpointercancel=up;return r}
function K(e){e.setAttribute('data-k',1);return e}
var artOk=false,artBusy=false,lits=[],hidden=[],skinG,tries=0;
function paint(e){var own=e.getAttribute('data-own');if(own){e.setAttribute('fill',e.getAttribute(e.on?'data-on':'data-off'));e.setAttribute('stroke',own);e.setAttribute('stroke-width',e.on?2.6:1.4);e.removeAttribute('opacity');e.style.filter=e.on?'drop-shadow(0 0 4px '+own+')':'';if(e.led){e.led.setAttribute('opacity',e.on?1:.3);e.tx.setAttribute('fill',e.on?'#fff':own)}}else if(artOk){e.setAttribute('fill',e.c);e.setAttribute('fill-opacity',.45);e.style.mixBlendMode='screen';e.setAttribute('stroke',e.c);e.setAttribute('stroke-width',3);e.setAttribute('opacity',e.on?1:0)}else{e.setAttribute('stroke',e.on?e.c:e.s0);e.setAttribute('stroke-width',e.on?4:e.w0);e.removeAttribute('opacity')}}
function lit(e,on,c){if(lits.indexOf(e)<0){lits.push(e);e.s0=e.getAttribute('stroke')||'#2b5d8f';e.w0=e.getAttribute('stroke-width')||2}e.on=on;e.c=c||'#35d6ff';paint(e)}
function param(v,apply){var p={v:v,init:v,views:[],set:function(x){p.v=clamp(x,0,1);p.views.forEach(function(f){f(p.v)});if(ac)apply(p.v)},apply:function(){apply(p.v)}};params.push(p);return p}
var params=[];
var BG=new URL(matchMedia('(pointer:coarse)').matches?'az-djpro18bg-m.webp?v=1':'az-djpro18bg.webp?v=small2',document.currentScript.src).href;
function P(t,a,q){return K(n(t,a,q))}
function cap(x,y,r){P('circle',{cx:x,cy:y,r:r+3,fill:'#05080f',stroke:'#1684ff','stroke-width':1.5,'pointer-events':'none'});P('circle',{cx:x,cy:y,r:r,fill:'url(#cap)',stroke:'#8795a8','stroke-width':1,'pointer-events':'none'});var l=P('line',{x1:x,y1:y-r*.3,x2:x,y2:y-r+1.5,stroke:'#fff','stroke-width':3,'stroke-linecap':'round','pointer-events':'none'});return function(deg){l.setAttribute('transform','rotate('+deg+' '+x+' '+y+')')}}
function knob(x,y,r,p){var cy=y-(y===343?11:8),turn=cap(x,cy,14);p.views.push(function(v){turn(v*270-135)});turn(p.v*270-135);var k=circ(x,cy,23,'transparent');drag(k,function(a,dx,dy){var v=p.v-(dy-dx)/160;if(p.detent&&Math.abs(v-.5)<.012&&Math.abs(dy-dx)<3)v=.5;p.set(v)});k.ondblclick=function(){p.set(p.init)}}
/* pro pitch sliders: one framed design for all four */
function pitchStrip(x,y,p){
  var outer=y===705,L=x<768,cx=outer?(L?95:1448):x,top=outer?672:632,bot=858,t=top+40,len=bot-40-t;
  var g=n('g',{transform:'rotate('+(outer?4.2:1.8)*(L?1:-1)+' '+cx+' '+(top+bot)/2+')'});
  function add(tag,a){var e=P(tag,a);g.appendChild(e);return e}
  function label(dy,text,size,fill){var e=K(txt(cx,dy,text,size,fill));g.appendChild(e);return e}
  add('rect',{x:cx-30,y:top,width:60,height:bot-top,rx:9,fill:'#060b14',stroke:'#24507f','stroke-width':1.5});
  label(top+13,outer?'PITCH':'TEMPO',11,'#dbefff');
  label(t-12,'+',13,'#8fb4e8');label(t+len+13,'\u2212',13,'#8fb4e8');
  add('rect',{x:cx-3,y:t-3,width:6,height:len+6,rx:3,fill:'#000',stroke:'#2b5d8f','stroke-width':1});
  for(var i=0;i<=8;i++){var w=i%4?6:10;add('path',{d:'M'+(cx-9-w)+' '+(t+len*i/8)+'h'+w+'M'+(cx+9)+' '+(t+len*i/8)+'h'+w,stroke:i===4?'#35d6ff':'#5f7392','stroke-width':i%4?1:1.6})}
  var led=add('circle',{cx:cx-23,cy:t+len/2,r:2.5,fill:'#2dff66'});
  var cap=add('g',{'pointer-events':'none'});
  [[{x:cx-19,y:-9,width:38,height:24,rx:5,fill:'#000',opacity:.65}],[{x:cx-19,y:-12,width:38,height:24,rx:5,fill:'url(#gloss)',stroke:'#a9c6ee','stroke-width':1}],[{x:cx-16,y:-9,width:32,height:5,rx:2,fill:'#fff',opacity:.22}],[{x:cx-17,y:-1.5,width:34,height:3,fill:'#6fe4ff'}]].forEach(function(q){cap.appendChild(P('rect',q[0]))});
  add('rect',{x:cx-24,y:bot-22,width:48,height:16,rx:4,fill:'#000',stroke:'#1b3556','stroke-width':1});
  var out=label(bot-14,'',9.5,'#35d6ff');
  function view(v){var d=(v-.5)*(outer?12:32),zero=Math.abs(d)<.05;cap.setAttribute('transform','translate(0 '+(t+(1-v)*len)+')');out.textContent=(zero?'0.0':(d>0?'+':'\u2212')+Math.abs(d).toFixed(1))+(outer?' st':'%');led.setAttribute('opacity',zero?1:.15)}
  p.views.push(view);view(p.v);
  var hit=box(cx-28,t-16,56,len+32,'none','transparent');g.appendChild(hit);
  drag(hit,function(a){var v=(t+len-a.y)/len;p.set(Math.abs(v-.5)<(outer?.03:.015)?.5:v)});hit.ondblclick=function(){p.set(.5)}}
function fader(x,y,len,p){if(y!==640)return pitchStrip(x,y,p);
 var L=x<768,ch4=y===640,t=ch4?678:y===705?714:668,h=(ch4?773:y===705?832:818)-t,cx=y===705?(L?96:1447):x,w=ch4?34:40;
 var bw=y===705?58:46,tilt,Q=ch4?0:y===705?(L?[94,4.2,'75,695 124.5,695 117.5,851 59,851']:[1449,-4.2,'1419,695 1468,695 1484,851 1426.5,851']):(L?[518,1.3,'496,642 545,642 541,838 491,838']:[1036,-2.3,'1008,642 1056,642 1064,838 1016,838']);if(Q){cx=Q[0];P('polygon',{points:Q[2],fill:'#070b13',stroke:'#1b2a40','stroke-width':1.5});tilt=n('g',{transform:'rotate('+Q[1]+' '+cx+' '+(t+h/2)+')'})}else P('rect',{x:cx-bw/2,y:617,width:bw,height:175,rx:6,fill:'#070b13',stroke:'#1b2a40'});P('rect',{x:cx-3,y:t-8,width:6,height:h+16,rx:3,fill:'#000',stroke:'#2b5d8f'},tilt);
 for(var i=0;i<=10;i++)P('path',{d:'M'+(cx-17)+' '+(t+h*i/10)+'h9m16 0h9',stroke:i===5?'#35d6ff':'#8795a8','stroke-width':1.5},tilt);
 var g=P('g',{'pointer-events':'none'},tilt);P('rect',{x:cx-w/2,y:-11,width:w,height:28,rx:6,fill:'#000',opacity:.7},g);P('rect',{x:cx-w/2,y:-15,width:w,height:28,rx:6,fill:'url(#gloss)',stroke:'#8fb4e8','stroke-width':1},g);P('rect',{x:cx-w/2+3,y:-12,width:w-6,height:8,rx:3,fill:'#fff',opacity:.28},g);P('rect',{x:cx-w/2+2,y:-2,width:w-4,height:3,fill:'#6fe4ff'},g);
 var hit=box(cx-24,t-18,48,h+36,'none','transparent');function view(v){g.setAttribute('transform','translate(0 '+(t+(1-v)*h)+')')}p.views.push(view);view(p.v);drag(hit,function(a){p.set((t+h-a.y)/h)})}
function meter(x,y,w,count,step){var a=[],i;for(i=0;i<count;i++)a.push(K(box(x,y+(count-1-i)*step,w,step-3,'none','#122033',1.5)));return function(v){a.forEach(function(r,j){var c=j>count*.82?['#ff3b3b','#2a1016']:j>count*.62?['#ffd21f','#2a2410']:['#2dff66','#0f2a1a'];r.setAttribute('fill',j<v*count?c[0]:c[1])})}}
function channel(i){var c={a:new Audio(),i:i,bpm:0,cues:[],cue:0,mode:0,fx:i===1?0:0,on:false,sync:1,name:'No track'};ch[i]=c;var f=D.createElement('input');f.type='file';f.accept='audio/*';f.hidden=true;root.appendChild(f);c.file=f;
 f.onchange=function(){c.load(f.files[0]);f.value=''};
 c.load=function(q){if(!q)return;audio();stopRev(c);c.buf=null;c.auto=false;c.level=1;mix();if(c.el){c.a.pause();c.a=c.el;c.el=null}if(/^blob:/.test(c.a.src))URL.revokeObjectURL(c.a.src);c.a.src=URL.createObjectURL(q);c.name=q.name.slice(0,24);c.st=null;c.bpm=0;c.cues=[];c.cue=0;c.loop=null;c.peaks=null;c.sync=1;c.synced=false;syncLamps();rate(c);
  q.arrayBuffer().then(function(b){ac.decodeAudioData(b,function(d){c.buf=d;c.rbuf=null;c.level=loudness(d);mix();bpm(c,d);rate(c);var x=d.getChannelData(0),s=Math.floor(x.length/200),j,m,t;c.peaks=[];for(j=0;j<200;j++){for(m=0,t=j*s;t<(j+1)*s;t+=30)m=Math.max(m,Math.abs(x[t]));c.peaks.push(m)}})})};
 c.play=function(){audio();if(c.rev)return stopRev(c,true);if(!c.a.src)return f.click();motor(c);if(c.synced)setTimeout(function(){align(c)},1200)};
 c.cueBtn=function(){if(!c.a.src)return f.click();if(!c.a.paused){c.a.pause();c.a.currentTime=c.cue}else c.cue=c.a.currentTime};
 function eq(k){return function(v){var db=v<.5?-40*Math.pow(1-v*2,1.6):(v-.5)*18;c.eq[k].gain.setTargetAtTime(db,ac.currentTime,.015);say(yt[c.i]?'YouTube: EQ works on song files only':['LOW','MID','HIGH'][k]+' '+(db>0?'+':'')+db.toFixed(1)+' dB')}}
 c.gain=param(.5,function(v){c.gn.gain.setTargetAtTime(v*2,ac.currentTime,.015)});c.hi=param(.5,eq(2));c.mid=param(.5,eq(1));c.low=param(.5,eq(0));c.hi.detent=c.mid.detent=c.low.detent=true;c.vol=param(1,mix);c.pitch=param(.5,function(v){var st=(v-.5)*12;if(!c.ps)return;c.ps.set(st)});c.lvl=param(.5,function(){fx(c)});c.filt=param(.5,function(){fx(c)});return c}
function rate(c){var o=c.i<2?ch[1-c.i]:null,f=1+((c.fine?c.fine.v:.5)-.5)*.32;if(c.synced&&o&&o.bpm&&c.bpm){var v=o.bpm*o.a.playbackRate/(c.bpm*f);while(v>1.415)v/=2;while(v<.707)v*=2;c.sync=v}c.a.preservesPitch=c.a.webkitPreservesPitch=true;c.base=c.sync*f;c.a.playbackRate=c.a.defaultPlaybackRate=c.base;if(ac&&c.u&&c.on)fx(c);if(o&&o.synced&&!c.synced)rate(o)}
function audio(){if(ac){if(ac.state!=='running')ac.resume();return}ac=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'playback'});/* stable audio *//* fast response */var bus=G(1);M={bus:bus,cue:G(1),hp:G(hpv),out:G(.8),lim:ac.createDynamicsCompressor(),rec:ac.createMediaStreamDestination(),an:ac.createAnalyser()};
 M.comp=M.lim;M.comp.threshold.value=-3;M.comp.knee.value=4;M.comp.ratio.value=20;M.comp.attack.value=.002;M.comp.release.value=.2;M.lim=G(.82);M.comp.connect(M.lim);bus.connect(M.out);var rumble=ac.createBiquadFilter();rumble.type='highpass';rumble.frequency.value=22;rumble.Q.value=-3.01;M.out.connect(rumble);/* clean headroom */var head=G(.6);rumble.connect(head);head.connect(M.comp);M.comp.threshold.value=-6;M.comp.knee.value=6;M.comp.ratio.value=12;M.comp.attack.value=.003;M.comp.release.value=.25;M.lim.connect(ac.destination);M.lim.connect(M.rec);M.lim.connect(M.an);M.cue.connect(M.hp);
 ch.forEach(function(c){c.gn=G(1);c.eq=[['lowshelf',250],['peaking',1000],['highshelf',4000]].map(function(e){var b=ac.createBiquadFilter();b.type=e[0];b.frequency.value=e[1];b.Q.value=.7;return b});c.g=G(1);var pre=G(1);c.u=unit(pre);pre.connect(c.g);c.pfl=G(c.cueOn?1:0);pre.connect(c.pfl);c.pfl.connect(M.cue);c.an=ac.createAnalyser();c.an.fftSize=256;
  ac.createMediaElementSource(c.a).connect(c.gn);c.ps=shifter(ac);c.stem=stemUnit(c.gn,c.ps.input);if(c.stems)c.stem(c.stems);c.ps.output.connect(c.eq[0]);c.eq[0].connect(c.eq[1]);c.eq[1].connect(c.eq[2]);c.eq[2].connect(c.u.in);c.g.connect(c.an);c.g.connect(bus)});params.forEach(function(p){p.apply()});mix()}
var hpv=.8,hpEl,hpDest,split,note,noteT;
function say(t){if(!note)return;note.textContent=t;clearTimeout(noteT);noteT=setTimeout(function(){note.textContent=''},1400)}
function route(id){audio();M.hp.disconnect();M.lim.disconnect();M.lim.connect(M.rec);M.lim.connect(M.an);if(hpEl)hpEl.pause();
 if(id==='split'){split=ac.createChannelMerger(2);[M.lim,M.hp].forEach(function(src,i){var m=G(1);m.channelCount=1;m.channelCountMode='explicit';src.connect(m);m.connect(split,0,i)});split.connect(ac.destination);return say('Split: left speakers, right headphones')}
 if(split){split.disconnect();split=null}M.lim.connect(ac.destination);if(!id)return say('Headphones off');
 hpDest=hpDest||ac.createMediaStreamDestination();M.hp.connect(hpDest);hpEl=hpEl||new Audio();hpEl.srcObject=hpDest.stream;hpEl.setSinkId(id).then(function(){return hpEl.play()}).then(function(){say('Headphones connected')},function(){say('Could not use that device')})}
function picker(){/* pro picker */setTimeout(function(){P('rect',{x:576.5,y:867.5,width:58,height:5,fill:'#05080f','pointer-events':'none'})},0);var fo=n('foreignObject',{x:573.5,y:835,width:60,height:28});K(fo);var s=D.createElement('select');s.setAttribute('aria-label','Headphone output');s.title='Headphone output';var ic=function(w,h,d,c,sw){return "url(\"data:image/svg+xml,"+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='"+w+"' height='"+h+"' viewBox='0 0 "+w+" "+h+"' fill='none' stroke='"+c+"' stroke-width='"+sw+"' stroke-linecap='round' stroke-linejoin='round'><path d='"+d+"'/></svg>")+"\")"};
 /* hp-style hp-gap */s.style.cssText='-webkit-appearance:none;appearance:none;box-sizing:border-box;width:58px;height:26px;margin:0;padding:0 6px 0 17px;font:700 8px Arial,Helvetica,sans-serif;letter-spacing:0;color:#eaf6ff;border:1px solid #2aa8ff;border-radius:13px;cursor:pointer;text-overflow:ellipsis;box-shadow:inset 0 1px 0 rgba(255,255,255,.14)';
 s.style.background=ic(10,10,'M1.500 6.500V5a3.500 3.500 0 0 1 7 0v1.500M1.500 6h1.3v3H1.500zM7.200 6h1.3v3H7.200z','#35d6ff',1.3)+' 3px 50% no-repeat,'+ic(7,5,'M1 1l2.500 2.500L6 1','#35d6ff',1.4)+' right 4px top 50% no-repeat,linear-gradient(#13294a,#050d1c)';s.style.width='60px';s.style.height='26px';s.style.borderRadius='7px';s.style.borderColor='#3b6ea8';s.style.fontSize='9px';s.style.boxShadow='inset 0 1px 0 rgba(255,255,255,.16),0 0 5px rgba(53,214,255,.3)';fo.appendChild(s);
 function fill(list){var v=s.value;s.length=0;s.add(new Option('OFF',''));s.add(new Option('SPLIT','split'));list.forEach(function(d,i){if(d.kind==='audiooutput'&&d.deviceId&&d.deviceId!=='default')s.add(new Option(d.label||'Output '+(i+1),d.deviceId))});if('setSinkId'in HTMLMediaElement.prototype)s.add(new Option('Find devices…','ask'));s.value=v}
 function scan(){if(navigator.mediaDevices&&'setSinkId'in HTMLMediaElement.prototype)navigator.mediaDevices.enumerateDevices().then(fill)}fill([]);scan();
 s.onchange=function(){if(s.value!=='ask')return route(s.value);s.value='';navigator.mediaDevices.getUserMedia({audio:true}).then(function(m){m.getTracks().forEach(function(t){t.stop()});scan();say('Now pick your headphones')},function(){say('Permission needed to list devices')})}}
function mix(){if(!ac)return;ch.forEach(function(c){var side=c.i%2;c.g.gain.setTargetAtTime(c.vol.v*Math.cos((side?1-xf:xf)*Math.PI/2)*(c.auto&&c.level||1),ac.currentTime,.05)})}
function fx(c,name){if(!ac)return;if(yt[c.i]&&(c.on||name))say('YouTube: effects work on song files only');var u=c.u,t=name||FX[c.fx],on=c.on||!!name,m=on?(name?.8:c.lvl.v):0,fv=c.filt.v,len=60/((c.bpm||120)*(c.a.playbackRate||1))*beat,low=fv<.48,high=fv>.52;
 u.f.type=high?'highpass':'lowpass';u.f.frequency.value=low?100*Math.pow(200,fv/.48):high?20*Math.pow(300,(fv-.52)/.48):t==='FILTER'&&on?1500:20000;u.f.Q.value=t==='FILTER'&&on?6:.7;
 u.fd.gain.value=t==='FILTER'&&on?m*3600:0;u.fo.frequency.value=u.flo.frequency.value=clamp(1/len,.05,12);
 u.echo.gain.value=t==='ECHO'||t==='DELAY'?m:0;u.dl.delayTime.value=clamp(len,.02,8);u.fb.gain.value=t==='ECHO'?.6:0;u.rv.gain.value=t==='REVERB'?m*1.6:0;
 if(t==='REVERB'&&on){clearTimeout(u.off);u.off=0;if(!u.live){u.rv.connect(u.cv);u.live=1}}else if(u.live&&!u.off)u.off=setTimeout(function(){u.rv.disconnect();u.live=0;u.off=0},3000);u.fl.gain.value=t==='FLANGER'?m:0;u.ph.gain.value=0;if(u.azGate)u.azGate();u.ws.curve=null /* clean-sound: no hidden clipping */}
var lampFa,fxName;
function pickFx(j){j=(j+FX.length)%FX.length;[0,1].forEach(function(i){ch[i].fx=j;fx(ch[i])});if(fxName)fxName.textContent=FX[j];lamps();say('Effect: '+FX[j])}
function lamps(){[0,1].forEach(function(i){var c=ch[i];if(c&&c.onBtn)lit(c.onBtn,c.on)});var b=ch[1];if(b&&b.sel)b.sel.forEach(function(e,q){lit(e,q===b.fx)});if(lampFa)lit(lampFa,ch[0].on&&ch[1].on)}
/* sampler sounds */
var PADS=[['REGGAE','Reggae_Horn'],['VOICE FX','fx-vo'],['VOICE','voice-sound01'],['SEQ FX','fx_sequal'],['FLEXI','flexitone'],['BEEP','beep'],['BEEP 2','beep-sound'],['DRUM'],
  ['FAHHH','Fahhh'],['COCK','Gun_Cocked_Pumped'],['SHOT','Gun_shot'],['M.GUN','machinegun'],['BOMB','BOM'],['DRUM 1'],['DRUM 2'],['DRUM 3'],
  ['AIR HORN','air-horn-djmix-1'],['HORN HALL','air-horn-hall'],['2X HORN','double-horn'],['TWO HORN','two-horn'],['BOMB HORN','bomb_and_horn'],['SWORD','Unsheathe-the-sword'],['CROSS','Crossing-swords'],['CLASH','Clashing-swords'],
  ['POLICE','police-car-siren'],['BUZZER','police-car-buzzer'],['LONG','siren-long'],['DOWN','Siren_down'],['SIREN 1','Siren-Sound1'],['SIREN 2','Siren-Sound2'],['SIREN 3','Siren-Sound3'],['HALL','siren-hall'],
  ['KILL BILL','Kill-Bill-Siren'],['LASER','Laser_dancehall'],['DELAY','Conductor-Delay'],['-'],['-'],['-'],['-'],['-'],
  ['-'],['-'],['-'],['-'],['-'],['-'],['-'],['-']],
  padRaw={},padBuf={},padPlaying={},padText=[];
function padFetch(f){if(!padRaw[f])padRaw[f]=fetch((/\/mixer\//.test(location.pathname)?'../':'')+'sounds/dj/'+f+'.mp3').then(function(r){if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).catch(function(e){delete padRaw[f];throw e});return padRaw[f]}
/* decode once, skip the silence at the start and even out the loudness */
function padEven(b){
  var win=Math.floor(b.sampleRate*.4),step=Math.floor(win/4),loud=0,first=b.length,q,i,at;
  for(q=0;q<b.numberOfChannels;q++){var d=b.getChannelData(q);
    for(i=0;i<d.length;i++)if(Math.abs(d[i])>.02){if(i<first)first=i;break}
    for(at=0;at===0||at+win<=d.length;at+=step){var sum=0,end=Math.min(d.length,at+win);for(i=at;i<end;i++)sum+=d[i]*d[i];loud=Math.max(loud,Math.sqrt(sum/win))}}
  var peak=0;for(q=0;q<b.numberOfChannels;q++){var y=b.getChannelData(q);for(i=0;i<y.length;i++){var m=Math.abs(y[i]);if(m>peak)peak=m}}
  var g=Math.min(8,.3/(loud||1),.95/(peak||1)),st=first<b.length?first:0,fi=Math.floor(b.sampleRate*.002),fo=Math.floor(b.sampleRate*.012);
  for(q=0;q<b.numberOfChannels;q++){var x=b.getChannelData(q),len=x.length;for(i=0;i<len;i++){var v=x[i]*g;if(i>=st&&i<st+fi)v*=(i-st)/fi;if(len-1-i<fo)v*=(len-1-i)/fo;x[i]=v}}
  return{b:b,at:st/b.sampleRate,gain:1.15}}
function padDecode(f){if(!padBuf[f])padBuf[f]=padFetch(f).then(function(a){return new Promise(function(ok,no){ac.decodeAudioData(a.slice(0),ok,no)})}).then(padEven).catch(function(e){delete padBuf[f];throw e});return padBuf[f]}
function padLoad(){audio();PADS.forEach(function(p){if(p[1])padDecode(p[1]).catch(function(){})})}
function padName(k,on){var t=padText[k%16],c=ch[(k%16)>>3];if(t&&(c.bank||0)===(k>>4))t.textContent=PADS[k][0]==='-'?'':(on?'\u25a0 ':'')+PADS[k][0]}
function padStop(k){var s=padPlaying[k];if(s){delete padPlaying[k];s.onended=null;s.stop();padName(k)}}
function hit(k){var p=PADS[k],f=p[1];say(p[0]);
  if(p[0]==='-')return;
  if(!f){var n=k>12?k-13:3,o=ac.createOscillator(),g=G(.6),t=ac.currentTime;o.type=['sine','triangle','square','sawtooth'][n%4];o.frequency.setValueAtTime(110*(1+n),t);o.frequency.exponentialRampToValueAtTime(40,t+.25);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g);g.connect(M.bus);o.start(t);o.stop(t+.3);return}
  if(padPlaying[k])return padStop(k);
  padDecode(f).then(function(s){padStop(k);var src=ac.createBufferSource(),g=G(s.gain);src.buffer=s.b;src.connect(g);g.connect(M.bus);src.onended=function(){delete padPlaying[k];padName(k)};padPlaying[k]=src;padName(k,true);src.start(0,s.at)}).catch(function(){say('Could not load '+p[0])})}
setInterval(function(){if(root&&root.style.display==='none')Object.keys(padPlaying).forEach(padStop)},500);
function poly(p,st,fill){return n('polygon',{points:p,fill:fill||'url(#panel)',stroke:st||'#1684ff','stroke-width':4,'stroke-linejoin':'round'})}
function loop(c,beats){if(!c.a.duration)return;c.beats=beats;c.loop={at:c.loop?c.loop.at:c.a.currentTime,len:60/(c.bpm||120)*beats}}
function flash(r,col){var f=r.cloneNode();f.style.cssText='pointer-events:none';f.setAttribute('fill',col);f.setAttribute('fill-opacity',.6);f.setAttribute('opacity',1);f.setAttribute('data-k',1);r.parentNode.appendChild(f);setTimeout(function(){f.remove()},140)}
function grain(c,at,rate,dur){var b=c.buf,x=ac.createBufferSource();if(rate<0){if(!c.rbuf){c.rbuf=ac.createBuffer(b.numberOfChannels,b.length,b.sampleRate);for(var k=0;k<b.numberOfChannels;k++)c.rbuf.getChannelData(k).set(b.getChannelData(k).slice().reverse())}x.buffer=c.rbuf}else x.buffer=b;x.playbackRate.value=Math.abs(rate);x.connect(c.gn);x.start(0,clamp(rate<0?b.duration-at:at,0,b.duration),dur);return x}
function stopRev(c,resume){var v=c.rev;if(!v)return;c.rev=null;v.n.stop();lit(v.btn,0);if(resume&&v.on)c.a.play()}
function loudness(b){var sum=0,count=0,k,i,j,d,e;for(k=0;k<b.numberOfChannels;k++){d=b.getChannelData(k);for(i=0;i+4096<=d.length;i+=4096){for(e=0,j=0;j<4096;j+=8)e+=d[i+j]*d[i+j];e/=512;if(e>.0001){sum+=e;count++}}}return count?clamp(.16/Math.sqrt(sum/count),.35,1.2):1}
function deck(i){var c=ch[i],X=function(x){return i?1542-x:x},B=function(a,b){return i?b:a};
 txt(B(123,1413),330,'DECK',12);var load=btn(B(121,1415),357,32,30,'AB'[i],'#35d6ff',function(){c.file.click()});
 [c.gain,c.hi,c.mid,c.low].forEach(function(p,j){knob(B([192,254,313,372],[1166,1226,1287,1346])[j],343,16,p,['GAIN','HIGH','MID','LOW'][j])});
 function sync(){var o=ch[1-i];if(c.synced){c.synced=false;c.sync=1;rate(c);say('Sync off')}else{if(!c.bpm||!o.bpm)return say(c.a.src&&o.a.src?'Sync: beat not ready yet':'Sync: load a song on both decks');o.synced=false;c.synced=true;rate(c);align(c);say('Synced to '+(c.bpm*c.a.playbackRate).toFixed(1)+' BPM')}syncLamps()}
 c.syncBtns=[];
 c.syncBtns.push(btn(B(122,1415),429,54,32,'SYNC','#1684ff',sync));btn(X(117),483,54,34,'CUE','#ff9a1f',c.cueBtn);
 c.syncBtns.push(btn(B(205,1206),273,46,26,'SYNC','#1684ff',sync));btn(B(270,1269),273,42,26,'CUE','#1684ff',c.cueBtn);btn(B(333,1332),273,42,26,'▶❚❚','#1684ff',c.play);
 var px=X(108);circ(px,556,31,'#081427','#3dff5a',4);txt(px,556,'▶❚❚',15,'#3dff5a');circ(px,556,31,'transparent').onpointerdown=c.play;
 /* crisp-keys: sharp copies drawn over the soft painted ones */
 (function(){var put=function(t,o){o['pointer-events']='none';return P(t,o)},word=function(x,y,t,size,fill){var e=K(txt(x,y,t,size,fill));e.style.setProperty('font-family','Arial,Helvetica,sans-serif','important');e.style.setProperty('font-weight','800','important');return e};
  [[B(122,1415),429,'SYNC','#1e90ff'],[X(117),483,'CUE','#ff9a1f']].forEach(function(q){var x=q[0],y=q[1];put('rect',{x:x-32,y:y-21,width:64,height:42,rx:10,fill:'#05080f'});var f=put('rect',{x:x-27,y:y-17,width:54,height:34,rx:7,fill:'#0b1424',stroke:q[3],'stroke-width':3});put('rect',{x:x-23,y:y-13,width:46,height:2,rx:1,fill:'#fff',opacity:.18});word(x,y+1,q[2],14,'#fff');f.style.filter='drop-shadow(0 0 6px '+q[3]+')';/* button glow */if(q[2]==='SYNC')c.syncFace=f});
  var x=X(108),y=556;put('circle',{cx:x,cy:y,r:38,fill:'#05080f'});put('circle',{cx:x,cy:y,r:32,fill:'#07140d',stroke:'#3dff5a','stroke-width':4}).style.filter='drop-shadow(0 0 7px #3dff5a)';put('circle',{cx:x,cy:y,r:26,fill:'none',stroke:'#1d6b31','stroke-width':1});
  put('path',{d:'M'+(x-13)+' '+(y-11)+'L'+(x+3)+' '+y+'L'+(x-13)+' '+(y+11)+'z',fill:'#eafff0'});put('rect',{x:x+6,y:y-11,width:4.5,height:22,rx:1,fill:'#eafff0'});put('rect',{x:x+13,y:y-11,width:4.5,height:22,rx:1,fill:'#eafff0'})})();
 var lx=B(106,1434),lp=btn(lx,614,40,20,'LOOP','#2b5d8f',function(r){if(c.loop){c.loop=null}else loop(c,4);lit(r,c.loop)});
 btn(lx-31,614,18,20,'◀','#2b5d8f',function(){loop(c,(c.beats||4)/2);lit(lp,c.loop)});btn(lx+31,614,18,20,'▶','#2b5d8f',function(){loop(c,(c.beats||4)*2);lit(lp,c.loop)});
 btn(B(82,1418),650,32,24,'◀◀','#2b5d8f',function(){c.a.currentTime-=5});btn(B(124,1460),650,32,24,'▶▶','#2b5d8f',function(){c.a.currentTime+=5});
 txt(B(100,1442),685,'PITCH',12);fader(B(90,1452),705,130,c.pitch);
 var x=B(310,1232),y=532,ang=0,was;circ(x,y,151,'#050b16','#1684ff',8);circ(x,y,135,'none','#35d6ff',7).setAttribute('stroke-dasharray','4 16');circ(x,y,127,'none','#1684ff',4);circ(x,y,112,'url(#metal)','#0a2a4d',3);var spin=n('g',{});circ(x,y,56,'#050c18','#35d6ff',4);n('rect',{x:x-3,y:y-108,width:6,height:28,rx:3,fill:'#fff','data-k':1},spin);txt(x,y+22,'NAHI DJ',18);
 [8,16,24,30,20,14,8].forEach(function(h,j){n('rect',{x:x-26+j*8,y:y+4-h,width:5,height:h,fill:'#35d6ff'})});
 /* disc-motion: light streaks and a marker only, no logo */
 (function(){var cx=B(311,1232),cy=526,g=P('g',{'pointer-events':'none'});c.ring=g;c.hub=[cx,cy];c.ang=0;
  var arc=function(r,a,b,col,w,o){var q=function(d){d*=Math.PI/180;return(cx+r*Math.cos(d)).toFixed(1)+' '+(cy+r*Math.sin(d)).toFixed(1)};g.appendChild(P('path',{d:'M'+q(a)+'A'+r+' '+r+' 0 0 1 '+q(b),fill:'none',stroke:col,'stroke-width':w,'stroke-linecap':'round',opacity:o}))};
  [[76,20,95,2,.55],[84,190,250,2,.4],[92,300,395,3,.8],[100,110,170,2,.45],[108,215,330,3,.65],[92,120,135,2,.4]].forEach(function(q){arc(q[0],q[1],q[2],'#bfe6ff',q[3],q[4])});
  arc(94,255,285,'#fff',26,.12);
  g.appendChild(P('line',{x1:cx,y1:cy-112,x2:cx,y2:cy-78,stroke:'#fff','stroke-width':6,'stroke-linecap':'round'}));
  c.spinBy=function(d){if(!layer)return;var R=116,w=c.dv;if(!w){w=c.dv=D.createElement('div');var s=D.createElementNS(NS,'svg');s.setAttribute('viewBox',(cx-R)+' '+(cy-R)+' '+2*R+' '+2*R);s.style.cssText='display:block;width:100%;height:100%';s.appendChild(g);w.appendChild(s);w.style.cssText='position:absolute;pointer-events:none;will-change:transform';layer.insertBefore(w,layer.firstChild)}var key=layer.style.width+layer.style.height;if(c.key!==key){c.key=key;var W=parseFloat(layer.style.width),H=parseFloat(layer.style.height),k=Math.min(W/1540,H/974);w.style.left=(W-1540*k)/2+(cx-R)*k+'px';w.style.top=(H-974*k)/2+(cy-6-R)*k+'px';w.style.width=w.style.height=2*R*k+'px'}if(!c.am){c.am=w.animate([{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],{duration:1800,iterations:Infinity});c.am.pause();c.am.currentTime=18e5;c.r=0}if(d)c.am.currentTime=c.am.currentTime+d*5};
  c.roll=function(r){if(!c.am||r===c.r)return;c.r=r;if(!r)return c.am.pause();if(c.am.updatePlaybackRate)c.am.updatePlaybackRate(r);else c.am.playbackRate=r;c.am.play()}})();
 c.vinyl=true;var vb,tool=function(k,t,col){var bx=B(188+k*104,1146+k*104),g='tg'+i+k;
  [['off',['#2a3446','#0d121d','#05080f']],['on',['#05080f','#0d121d','#141c2c']]].forEach(function(q){var gr=n('linearGradient',{id:g+q[0],x1:0,y1:0,x2:0,y2:1},svg.querySelector('defs'));q[1].forEach(function(cl,j){n('stop',{offset:[0,.5,1][j],'stop-color':cl},gr)})});
  if(k===0){/* one recessed bay per deck, so the keys look built into the body */
   var x=bx-58;K(box(x,869,324,58,'#4a5468','#252b37',12));K(box(x+5,874,314,48,'#05070b','#090c12',9));
   K(n('path',{d:'M'+(x+14)+' 924.5h296',stroke:'#7b879c','stroke-width':1,opacity:.55,'pointer-events':'none'}))}
  K(box(bx-48,878,96,40,'#000','#000',7));
  var r=K(box(bx-45,881,90,34,'#3d475a','url(#'+g+'off)',6));r.style.cursor='pointer';r.setAttribute('data-own',col);r.setAttribute('data-off','url(#'+g+'off)');r.setAttribute('data-on','url(#'+g+'on)');
  r.led=K(n('rect',{x:bx-15,y:884,width:30,height:3,rx:1.5,fill:col,'pointer-events':'none'}));
  r.tx=K(txt(bx,901,t,13,col));r.tx.setAttribute('style','letter-spacing:1.2px');r.tx.style.setProperty('font-family','Arial,Helvetica,sans-serif','important');r.tx.style.setProperty('font-weight','700','important');return r};
 vb=tool(0,'VINYL','#1e78ff');vb.onpointerdown=function(){audio();c.vinyl=!c.vinyl;lit(vb,c.vinyl)};lit(vb,true);
 var rv=tool(1,'REVERSE','#ff3b5c');rv.onpointerdown=function(){audio();if(c.rev)return stopRev(c,true);if(!c.buf)return say('Reverse needs a song file');var on=!c.a.paused,p=c.a.currentTime||c.buf.duration;c.a.pause();c.rev={p:p,t:ac.currentTime,on:on,btn:rv,n:grain(c,p,-c.a.playbackRate,p)};lit(rv,1,'#ff3b5c')};
 var sc=tool(2,'SCRATCH','#ffd21f'),si,sw,sp;sc.onpointerdown=function(){audio();if(!c.buf)return say('Scratch needs a song file');stopRev(c);sw=!c.a.paused;sp=c.a.currentTime;c.a.pause();lit(sc,1,'#ffd21f');var k=0;clearInterval(si);(function go(){var f=k++%2;grain(c,sp+(f?.2:0),f?-1.7:1.7,.11);c.turn(f?-25:25)})();si=setInterval(function(){var f=k++%2;grain(c,sp+(f?.2:0),f?-1.7:1.7,.11);c.turn(f?-25:25)},120)};
 lit(rv,0);lit(sc,0);c.rv=rv;c.sc=sc;c.vb=vb;sc.onpointerup=sc.onpointerleave=sc.onpointercancel=function(){if(!si)return;clearInterval(si);si=0;lit(sc,0);if(sw)c.a.play()};
 spin.firstChild.remove();c.turn=function(a){c.spinBy(a)};
 /* clean disc graph: sharp, balanced bars over the rough ones on both decks */
 (function(){var cx=B(311,1232);
  P('rect',{x:cx-38,y:495,width:76,height:45,rx:6,fill:'#00020b','pointer-events':'none'});
  [4,6,8,10,12,10,8,6,4].forEach(function(h,j){for(var k=0;k<h;k++)P('rect',{x:cx-34.75+j*8,y:535-k*3.2,width:5.5,height:2.3,rx:.5,fill:k>8?'#a8f4ff':k>3?'#35d6ff':'#1684ff','pointer-events':'none'})})})();
 drag(circ(x,y,153,'transparent'),function(p,dx,dy,first){if(first){stopRev(c);was=!c.a.paused;if(c.vinyl)c.a.pause();return}var q=Math.atan2(p.y-y,p.x-x)-Math.atan2(p.y-dy-y,p.x-dx-x);q=Math.atan2(Math.sin(q),Math.cos(q));c.turn(q*57.3);if(!c.a.duration)return;var at=clamp(c.a.currentTime+q*(c.vinyl?.6:.15),0,c.a.duration);if(c.vinyl&&c.buf&&q)grain(c,at,q<0?-1.5:1.5,.06);c.a.currentTime=at},function(){if(c.vinyl&&was)c.a.play()});
 var tabs=['HOT CUE','PAD FX','SLICER','SAMPLER'].map(function(t,j){return btn(B([192,268,343,420],[1128,1201,1274,1349])[j],721,64,24,t,'#2b5d8f',function(){c.setMode(j)})});
 c.setMode=function(j){var b=j===3&&c.mode===3?((c.bank||0)+1)%3:0;c.bank=b;c.mode=j;if(j===3){for(var q=0;q<8;q++){var m=i*8+q+b*16;padName(m,!!padPlaying[m])}say('AB'[i]+' sampler bank '+(b+1))}setTimeout(function(){for(var q=0;q<8;q++)if(padText[i*8+q])padText[i*8+q].style.display=c.mode===3?'':'none'},0);if(j===3)padLoad();tabs.forEach(function(e,q){lit(e,q===j)})};c.setMode(0);
 COL.forEach(function(col,j){var r=box((j>3?B([181,258,335,413],[1137,1212,1287,1361]):B([188,264,340,417],[1132,1208,1282,1356]))[j%4]-31,(j>3?804:745),62,53,col,'#081427',9),t=0;r.setAttribute('stroke-width',5);r.setAttribute('fill',col);/* solid pads */r.style.cursor='pointer';(c.pads=c.pads||[])[j]=r;
  var pn=K(txt(+r.getAttribute('x')+31,+r.getAttribute('y')+27,PADS[i*8+j][0],10,'#06101f'));pn.style.cssText='stroke:none;letter-spacing:.3px;display:none';pn.style.setProperty('font-family','Helvetica Neue,Helvetica,Arial,sans-serif','important');pn.style.setProperty('font-weight','700','important');padText[i*8+j]=pn;padFit(pn);
  var d=c;/* pads both channels */
  r.onpointerdown=function(){audio();lit(r,1,col);t=Date.now();var o=ch[i+2];d=o.a.src&&(!c.a.src||(c.a.paused&&!o.a.paused))?o:c;if(c.mode===3)return hit(i*8+j+(c.bank||0)*16);if(c.mode===1){fx(c,FX[j%5]);fx(o,FX[j%5]);return}if(!d.a.duration)return say('Load a song on side '+'AB'[i]+' first');
   if(c.mode===4){d.loop=null;loop(d,[.25,.5,1,2,4,8,16,32][j])}else if(c.mode===2){var P=60/(d.bpm||120),now=d.a.currentTime,b0=d.beat0||0,bar=b0+Math.floor((now-b0)/(8*P))*8*P;if(!d.slice)d.slice={t:now,w:Date.now()};d.loop={at:Math.max(0,bar+j*P),len:P};d.a.currentTime=d.loop.at}else if(d.cues[j]===undefined)d.cues[j]=d.a.currentTime;else d.a.currentTime=d.cues[j]};
  r.onpointerup=r.onpointerleave=r.onpointercancel=function(){if(!t)return;if(c.mode===2){d.loop=null;if(d.slice){if(!d.a.paused)d.a.currentTime=d.slice.t+(Date.now()-d.slice.w)/1000*d.a.playbackRate;d.slice=null}}if(c.mode===1){fx(c);fx(ch[i+2])}if(c.mode===0&&Date.now()-t>800)d.cues[j]=undefined;t=0;setTimeout(function(){if(!t)lit(r,0)},150)}});
 var on,fxb=[],name,sel=function(j){c.fx=(j+5)%5;c.sel=fxb;if(name)name.textContent=FX[c.fx];fx(c);lamps()};
 if(!i){txt(521,329,'BEAT FX',13);box(478,350,86,48,'#1684ff','#04224a',5);name=fxName=txt(521,364,'ECHO',15,'#35d6ff');var bt=txt(521,385,'1/2 BEAT',11);
  var STEPS=[.125,.25,.5,1,2,4],NAMES=['1/8','1/4','1/2','1','2','4'],setBeat=function(b){beat=b;var t=NAMES[STEPS.indexOf(b)]+' BEAT';bt.textContent=t;[0,1].forEach(function(k){fx(ch[k])});say(t)},step=function(d){setBeat(STEPS[clamp(STEPS.indexOf(beat)+d,0,STEPS.length-1)])};
  btn(487,422,22,22,'◀','#1684ff',function(){step(-1)});btn(520,422,22,22,'★','#1684ff',function(){setBeat(1)});btn(553,422,22,22,'▶','#1684ff',function(){step(1)})}
 else{box(1004,318,48,22,'#1684ff');txt(1028,329,'FX',13);K(P('rect',{x:991,y:343,width:68,height:162,rx:9,fill:'#070b13',stroke:'#1b4d85','stroke-width':1.2,'pointer-events':'none'}));FX.forEach(function(t,j){var y=360+j*32,r=K(btn(1025,y,58,24,'','#1684ff',function(){pickFx(j)}));r.setAttribute('data-own','#35d6ff');r.setAttribute('data-on','#0d4f86');r.setAttribute('data-off','#0b1830');r.setAttribute('rx',6);r.on=false;paint(r);fxb.push(r);var l=K(txt(1025,y,t,10,'#fff'));l.setAttribute('pointer-events','none')});c.sel=fxb;setTimeout(lamps,0)}
 knob(B(521,1027),B(474,545),20,c.lvl,B('FX LEVEL','LEVEL'));on=btn(B(522,1029),B(549,608),42,26,'ON','#1684ff',function(){c.on=!c.on;fx(c);lamps()});c.onBtn=on;
 fader(B(521,1036),655,175,c.fine);}
function strip(i){var c=ch[i],x=[672,813,742,883][i];/* AB arrangement */if(i)n('path',{d:'M'+(x-36)+' 325V800',stroke:'#2a3c55','stroke-width':2});
 var num=btn(x,335,40,22,['1 A','3 B','2 A','4 B'][i],'#35d6ff',function(){c.file.click()});
 [c.gain,c.hi,c.mid,c.low].forEach(function(p,j){knob(x,370+j*57,16,p,['GAIN','HIGH','MID','LOW'][j])});
 var lamp=P('rect',{x:x-21,y:584,width:42,height:26,rx:5,fill:'none',stroke:'#ff9a1f','stroke-width':3,visibility:'hidden'});btn(x,597,42,26,'CUE','#ff9a1f',function(){audio();c.cueOn=!c.cueOn;c.pfl.gain.value=c.cueOn?1:0;lamp.setAttribute('visibility',c.cueOn?'visible':'hidden');say('Channel '+[1,3,2,4][i]+' headphone cue '+(c.cueOn?'on':'off'))});fader(x,640,142,c.vol);c.meter=function(){};
 var pb=btn(x,637,42,26,'','#3dff5a',c.play),pl=K(txt(x,637,'▶',13,'#8795a8'));pb.setAttribute('data-k',1);pb.setAttribute('data-play',i);var nm=K(txt(x,617,'',9,'#dbefff'));nm.setAttribute('data-name',i);
 c.showPlay=function(){var on=!c.a.paused,st=(on?2:0)+(c.a.src?1:0);if(st===c.st)return;c.st=st;pl.textContent=on?'❚❚':'▶';pl.setAttribute('fill',c.a.src?'#3dff5a':'#8795a8');pb.setAttribute('stroke',c.a.src?'#3dff5a':'#35506e');pb.setAttribute('stroke-width',on?3:1.5);pb.style.filter='';nm.textContent=c.a.src?c.name.slice(0,10):''}}
function padFit(t){new MutationObserver(function(){var long=t.textContent.length>7;
  if(long){t.setAttribute('textLength',54);t.setAttribute('lengthAdjust','spacingAndGlyphs')}else{t.removeAttribute('textLength')}}).observe(t,{childList:true})}
function build(){root=D.createElement('div');root.className='azx-regular';var az=D.createElement('style');az.textContent='.azx-regular,.azx-regular *{font-family:Arial,Helvetica,sans-serif!important;font-weight:400!important;font-style:normal!important;text-shadow:none!important}';D.head.appendChild(az);root.style.cssText='position:fixed;inset:0;z-index:2147483000;background:#02060d;overflow:hidden;direction:ltr;user-select:none;-webkit-user-select:none';root.setAttribute('translate','no');D.body.appendChild(root);/* zoom lock */(function(){function open(){return root.style.display!=='none'}function stop(e){if(open())e.preventDefault()}
  addEventListener('wheel',function(e){if(e.ctrlKey||e.metaKey)stop(e)},{passive:false,capture:true});
  addEventListener('keydown',function(e){if((e.metaKey||e.ctrlKey)&&/^(Equal|Minus|Digit0|NumpadAdd|NumpadSubtract|Numpad0)$/.test(e.code))stop(e)},true);
  ['gesturestart','gesturechange','gestureend','dblclick'].forEach(function(t){D.addEventListener(t,stop,{passive:false,capture:true})});
  D.addEventListener('touchmove',function(e){if(e.touches.length>1)stop(e)},{passive:false,capture:true});root.style.touchAction='none';root.style.overscrollBehavior='none'})();svg=D.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 6 1540 974');svg.setAttribute('text-rendering','geometricPrecision');root.appendChild(svg);
 /* club-smoke smoke-real smoke-low: purple and sky-blue wisps drifting on a dark floor */
 (function(){var box=D.createElement('div');box.style.cssText='position:absolute;inset:0;z-index:0;overflow:hidden;pointer-events:none';root.insertBefore(box,root.firstChild);
 var N=384;function hash(x,y,s){var h=(x*374761393+y*668265263+s*1442695041)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967295}
 function noise(u,v,p,s){var x=u*p,y=v*p,i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,i0=(i%p+p)%p,j0=(j%p+p)%p,i1=(i0+1)%p,j1=(j0+1)%p;a=a*a*(3-2*a);b=b*b*(3-2*b);var t=hash(i0,j0,s),q=hash(i0,j1,s);t+=(hash(i1,j0,s)-t)*a;q+=(hash(i1,j1,s)-q)*a;return t+(q-t)*b}
 function fbm(u,v,s,o){var r=0,w=.5,p=3,k;for(k=0;k<o;k++){r+=w*noise(u,v,p,s+k);w*=.52;p*=2}return r}
 function tile(seed,rgb,max){var c=D.createElement('canvas');c.width=c.height=N;var g=c.getContext('2d'),im=g.createImageData(N,N),d=im.data,x,y,i=0;
  for(y=0;y<N;y++)for(x=0;x<N;x++,i+=4){var u=x/N,v=y/N,qx=fbm(u,v,seed,4),qy=fbm(u,v,seed+9,4),f=fbm(u+.55*(qx-.5),v+.55*(qy-.5),seed+21,6),a=Math.max(0,Math.min(1,(f-.36)/.36));a=a*a*(3-2*a);d[i]=rgb[0];d[i+1]=rgb[1];d[i+2]=rgb[2];d[i+3]=a*max*255}
  g.putImageData(im,0,0);return c.toDataURL()}
 var T=Math.round(Math.max(innerWidth,innerHeight,600)*.85),st=D.createElement('style');root.appendChild(st);
 [['azSmokeP',3,[150,60,255],.25,48,1,-1],['azSmokeS',57,[70,195,255],.2,66,-1,-1]].forEach(function(q,n){setTimeout(function(){
  st.textContent+='@keyframes '+q[0]+'{to{transform:translate3d('+q[5]*T+'px,'+q[6]*T+'px,0)}}';
  var e=D.createElement('div');e.style.cssText='position:absolute;left:-'+T+'px;top:-'+T+'px;right:-'+T+'px;bottom:-'+T+'px;background-size:'+T+'px '+T+'px;will-change:transform;animation:'+q[0]+' '+q[4]+'s linear infinite';e.style.backgroundImage='url('+tile(q[1],q[2],q[3])+')';box.appendChild(e)},60*n+30)});
 var shade=D.createElement('div');shade.style.cssText='position:absolute;inset:0;z-index:1;background:linear-gradient(rgba(2,4,12,.45),rgba(2,4,12,.1) 55%,rgba(2,4,12,.25))';box.appendChild(shade)})();
 
var df=n('defs',{});[['panel','#1c2431','#080c13'],['metal','#c3cdd9','#232b38'],['art','#ff2bd6','#1684ff'],['cap','#5b6778','#0b0f17'],['gloss','#5f86c4','#050b1c']].forEach(function(g){var l=n('linearGradient',{id:g[0],x1:0,y1:0,x2:.6,y2:1},df);n('stop',{offset:0,'stop-color':g[1]},l);n('stop',{offset:1,'stop-color':g[2]},l)});
 [0,1,2,3].forEach(channel);/* linked sliders */[0,1].forEach(function(i){var o=ch[i+2];ch[i].pitch.views.push(function(v){o.pitch.set(v)})});[0,1].forEach(function(i){ch[i].fine=param(.5,function(){var c=ch[i];if(c.synced){c.synced=false;c.sync=1;syncLamps();say('Sync off')}rate(c);rate(ch[i+2])});ch[i+2].fine=ch[i].fine});
 poly('66,304 1470,304 1516,858 1462,934 1200,934 1158,972 380,972 336,934 74,934 20,858');
 poly('106,134 470,134 456,304 66,304 76,240');poly('1066,134 1430,134 1460,240 1470,304 1080,304');poly('478,14 1062,14 1094,302 446,302');
 ['M30 882H320L372 925','M1506 882H1216L1164 925','M80 240L122 298','M1456 240L1414 298'].forEach(function(d){n('path',{d:d,fill:'none',stroke:'#2aa8ff','stroke-width':7,'stroke-linecap':'round'})});
 txt(732,39,'NAHI DJ',25,'#fff').setAttribute('font-style','italic');txt(835,41,'Mixer Pro',16,'#35d6ff');box(488,60,566,192,'#14406e','#020812',4);
 var info=[0,1].map(function(i){var x=i?962:528,l=i?488:0;box(i?932:494,68,24,24,'#35d6ff','#0b6fd6',3);txt(i?944:506,80,i?'3':'1',15,'#fff');box(488+l*.967,108,92,90,'none','url(#art)',3);circ(534+i*472,136,13,'#050814');n('path',{d:'M'+(508+i*472)+' 198q4-44 26-44t26 44z',fill:'#050814'});
  return{name:txt(x,74,'',12,'#fff','start'),time:txt(x,91,'',12,'#35d6ff','start'),bpm:txt(i?1043:496,214,'',13,'#fff',i?'end':'start'),wave:n('path',{'data-k':1,stroke:i?'#ff9a1f':'#2aa8ff','stroke-width':1.5,fill:'none'})}});
 n('path',{'data-k':1,d:'M769 62V250',stroke:'#fff','stroke-width':3});var over=[];for(var k=0;k<94;k++)over.push(K(box(494+k*5.9,236,4,12,'none','hsl('+(k*4)+',90%,55%)',1)));
 deck(0);deck(1);box(575,315,395,555,'#1684ff','#05080e',8);[0,1,2,3].forEach(strip);
 var spec=[];P('rect',{x:122,y:146,width:218,height:100,rx:5,fill:'#020812',stroke:'#2b6fae','stroke-width':1.5});for(k=0;k<22;k++)for(var r=0;r<11;r++)P('rect',{x:133+k*9.2,y:234-r*7.6,width:6,height:4,fill:'#0b2442'});for(k=0;k<22;k++)spec.push(K(box(133+k*9.2,234,6,4,'none','#35d6ff',1)));
 [0,1].forEach(function(i){var x=i?1143:393,a=.5,kn,turn;turn=cap(x,172,18),kn=circ(x,178,30,'transparent');drag(kn,function(p,dx,dy){a-=dy;turn(a*3);if(ch[i].a.duration)ch[i].a.currentTime-=dy*.2})});
 box(1195,150,230,95,'#14406e','#020812',4);var disc=n('g',{});circ(1268,197,42,'#062a55','#1684ff',4);circ(1268,197,7,'#35d6ff');var needle=n('line',{x1:1268,y1:197,x2:1304,y2:167,stroke:'#fff','stroke-width':4});txt(1372,192,'NAHI DJ',18,'#fff');txt(1372,217,'PRO',16,'#35d6ff');
 /* LED lines */[[579,58],[918,52]].forEach(function(q){P('rect',{x:q[0],y:320,width:q[1],height:256,fill:'#05080b','pointer-events':'none'})});
 [638,707,848,917].forEach(function(x){P('path',{d:'M'+x+' 322V574',stroke:'#2f6db5','stroke-width':1.5,'pointer-events':'none'})});
 [[588,345,38,227],[929,345,38,227],[768,345,19,227],[937,752,39,94]].forEach(function(q){P('rect',{x:q[0],y:q[1],width:q[2],height:q[3],rx:6,fill:'#04070e',stroke:'#2b6fae','stroke-width':1.5,'pointer-events':'none'})});
  /* gray lines: hide the uneven white ones, then draw matching lines */
 (function(){function cover(x,y,w,h){P('rect',{x:x,y:y,width:w,height:h,fill:'#04060a','pointer-events':'none'})}
  function line(d){P('path',{d:d,fill:'none',stroke:'#6b7585','stroke-width':1.5,'stroke-linecap':'round','pointer-events':'none'})}
  cover(633,320,10,335);cover(633,672,10,129);cover(638,655,5,17);
  cover(773,320,11,25);cover(773,573,11,228);
  [[702,11],[843,11],[912,12]].forEach(function(q){cover(q[0],320,q[1],481)});
  /* side frames: hide the old slanted edges and leftover ends */
  cover(566,322,16,332);cover(566,654,9,18);cover(566,672,16,180);cover(969,322,19,320);cover(977,642,11,210);
  cover(633,801,10,51);cover(913,801,14,51);cover(578,640,54,12);cover(924,640,54,12);
  cover(566,851,16,24);cover(969,851,19,24);cover(633,851,10,22);cover(913,851,14,22);line('M637 322V654M637 672V874');
  line('M777.5 322V342M777.5 576V798');
  /* closing lines */
  [707,848].forEach(function(x){line('M'+x+' 322V798')});line('M918 322V874');line('M637 798H918');
  P('rect',{x:570,y:324.5,width:415,height:549.5,rx:6,fill:'none',stroke:'#6b7585','stroke-width':1.5,'pointer-events':'none'});
  line('M570 646H637');line('M918 646H985')})();
  var lm=[meter(943,760,11,9,9),meter(958,760,11,9,9)];[[594,0],[610,2],[935,1],[951,3]].forEach(function(q){ch[q[1]].meter=meter(q[0],350,10,24,9);ch[q[1]].meter(0);K(txt(q[0]+5,334,String([1,3,2,4][q[1]]),10))});lm.push(meter(771,350,5,24,9),meter(779,350,5,24,9));lm.forEach(function(f){f(0)});
 P('rect',{x:573,y:652,width:66,height:24,fill:'#05080f','pointer-events':'none'});P('path',{d:'M637 650V678',stroke:'#6b7585','stroke-width':1.5,fill:'none','pointer-events':'none'});var hl=K(txt(604,664,'HEADPHONES',8));/* headphone centred */circ(606,706,19,'url(#metal)','#1b4d85',3);txt(606,739,'LEVEL',11);circ(605,778,16,'#000','#c3cdd9',4);txt(605,818,'🎧',20);
 knob(606,706,18,HP=param(.8,function(v){hpv=v;M.hp.gain.value=v}));picker();stemPanel();
 /* bottom cut light: same cut corners as the top of the screen */
 P('rect',{x:510,y:294.5,width:514,height:11.5,fill:'#03060f','pointer-events':'none'});
 ['M445 288L456.5 300H510','M1088 288L1078 300H1024'].forEach(function(d){[['#0a35d6',10,.5],['#1684ff',6,1],['#8af2ff',2.6,1]].forEach(function(q){
  P('path',{d:d,fill:'none',stroke:q[0],'stroke-width':q[1],'stroke-opacity':q[2],'stroke-linecap':'round','stroke-linejoin':'round','pointer-events':'none'})})});
 /* top line cover */P('rect',{x:562,y:306,width:420,height:17,rx:3,fill:'#000','pointer-events':'none'});note=P('text',{x:770,y:304,'text-anchor':'middle','dominant-baseline':'central','font-family':'Arial,Helvetica,sans-serif',fill:'#fff','font-size':14,'font-weight':400,'pointer-events':'none'});note.ownerSVGElement.setAttribute('font-family','Arial,Helvetica,sans-serif');
 var master=mst=param(.8,function(v){M.out.gain.setTargetAtTime(v,ac.currentTime,.015)});txt(953,664,'MASTER',11);knob(954,706,18,master,'LEVEL');
 txt(780,808,'CROSSFADER',12);P('rect',{x:684,y:818,width:192,height:50,rx:6,fill:'#070b13',stroke:'#1b4d85'});P('rect',{x:700,y:841,width:160,height:4,rx:2,fill:'#000',stroke:'#2b6fae','stroke-width':1});for(var t=0;t<=10;t++){var h=t===5?13:t%5?5:9;P('path',{d:'M'+(705+t*15)+' '+(837-h)+'v'+h+'M'+(705+t*15)+' 849v'+h,stroke:t===5?'#35d6ff':'#8795a8','stroke-width':1.2})}var xg=P('g',{'pointer-events':'none'});P('rect',{x:-12,y:823,width:24,height:40,rx:4,fill:'url(#cap)',stroke:'#aebbd0'},xg);P('rect',{x:-2,y:826,width:4,height:34,fill:'#35d6ff'},xg);var bx=box(684,820,192,46,'#1b4d85','#020a16',6),xp=param(.5,function(v){xf=v;mix()});xp.views.push(function(v){xg.setAttribute('transform','translate('+(705+v*150)+' 0)')});xp.views[0](.5);XF=xp;bx.after(xg);drag(bx,function(a){xp.set((a.x-705)/150)});txt(664,843,'‹',34);txt(896,843,'›',34);
 poly('606,882 954,882 980,915 946,972 614,972 580,915','#2aa8ff','#04080f');txt(783,914,'NAHI DJ',46,'#fff').setAttribute('font-style','italic');txt(787,950,'Mixer Pro',20,'#35d6ff');
 var tb=[['HOT CUE',518,70,0],['LOOP',605,86,4],['SLICER',700,86,2],['SAMPLER',797,90,3]].map(function(t){return btn(t[1],272,t[2],28,t[0],'#2b5d8f',function(){ch[0].setMode(t[3]);ch[1].setMode(t[3])})});
 var fa=btn(904,272,106,28,'FX','#2b5d8f',function(r){var v=!(ch[0].on&&ch[1].on);[0,1].forEach(function(i){ch[i].on=v;fx(ch[i])});lamps()});btn(1012,272,90,28,'MIXER','#2b5d8f',function(r){lit(r,1);setTimeout(function(){lit(r,0)},350);params.forEach(function(p){p.set(p.init)})});
 var showTop=function(){tb.forEach(function(e,q){var m=[0,4,2,3][q];lit(e,ch[0].mode===m||ch[1].mode===m)})};[0,1].forEach(function(i){var o=ch[i].setMode;ch[i].setMode=function(j){o(j);showTop()}});showTop();
 lampFa=fa;lamps();
 extra();PADS.forEach(function(p){if(p[1])padFetch(p[1]).catch(function(){})});
    var mr,parts,url,rec=btn(540,39,66,24,'● REC','#ff3b5c',function(){if(mr&&mr.state==='recording')return mr.stop();if(!window.MediaRecorder)return;parts=[];mr=new MediaRecorder(M.rec.stream,{audioBitsPerSecond:320000});mr.ondataavailable=function(e){parts.push(e.data)};mr.onstop=function(){lit(rec,0);new Blob(parts).arrayBuffer().then(function(b){ac.decodeAudioData(b,function(q){url=URL.createObjectURL(wav(q));lit(save,1)})})};mr.start();lit(rec,1,'#c4122f')}),
 save=btn(610,39,62,24,'SAVE','#1684ff',function(){if(!url)return say('To save: press REC, press it again to stop, then SAVE');var a=D.createElement('a');a.href=url;a.download='nahi-mix.wav';a.click()}),clock=txt(975,40,'',13),clockShow=ledClock();
    /* clear, bold REC and SAVE labels */
    [rec,save].forEach(function(b){var t=b.nextSibling;t.setAttribute('fill','#fff');[['font-family','Arial,Helvetica,sans-serif'],['font-weight','800'],['font-size','15px'],['letter-spacing','.8px']].forEach(function(q){t.style.setProperty(q[0],q[1],'important')})});
 function azRelease(){ch.forEach(function(c){(c.pads||[]).forEach(function(r){if(r.onpointerup)r.onpointerup()});if(c.sc&&c.sc.onpointerup)c.sc.onpointerup()})}
 document.addEventListener('visibilitychange',function(){if(document.hidden)azRelease()});
 svg.addEventListener('contextmenu',function(e){e.preventDefault()});
 btn(1500,30,40,34,'✕','#2b5d8f',function(){});
 var shut=K(circ(1497,33,40,'transparent'));shut.style.cssText='cursor:pointer;touch-action:manipulation';
 shut.onclick=function(){azRelease();Object.keys(padPlaying).forEach(padStop);root.style.display='none';stopYT();if(mr&&mr.state==='recording')mr.stop();ch.forEach(function(c){if(c.ramp){clearInterval(c.ramp);c.ramp=0}c.a.pause()})};
 var gear=K(circ(1030,39,15,'transparent'));gear.style.cursor='pointer';gear.onpointerdown=function(){if(helpBox)helpBox.style.display=helpBox.style.display==='none'?'block':'none'};
 root.ondragover=function(e){e.preventDefault()};root.ondrop=function(e){e.preventDefault();ch[pt(e).x<768?0:1].load(e.dataTransfer.files[0])};
 function avg(an){var d=new Uint8Array(an.frequencyBinCount);an.getByteFrequencyData(d);return{d:d,v:d.reduce(function(s,v){return s+v},0)/d.length/130}}
 /* smooth-disc removed: no-disc-circle */
 var last=0;(function turnDiscs(t){var dt=last&&t?Math.min(50,t-last):0;last=t||0;
  if(root.style.display!=='none')ch.forEach(function(c){if(!c.spinBy)return;var src=!c.a.paused?c:ch[c.i+2];c.spinBy(0);if(c.roll)c.roll(src&&!src.a.paused?(src.a.playbackRate||1):0)});
  if((!ch[1].a.paused||!ch[3].a.paused)&&!matchMedia('(pointer:coarse)').matches)needle.setAttribute('transform','rotate('+(Date.now()/5%360)+' 1268 197)');
 requestAnimationFrame(turnDiscs)})();
 (function(){var k=function(e){return K(e)},T=function(p,x,y,t,s,f){var e=k(txt(x,y,t,s,f));p.appendChild(e);return e},R=function(p,a){return k(n('rect',a,p))};
var logo=function(p,x,y,z){k(n('circle',{cx:x,cy:y,r:13*z,fill:'#0a1a38',stroke:'#2b6fae','stroke-width':1.5*z},p));T(p,x,y,'<S>',11*z,'#7fd0ff')};
var small=k(n('g',{role:'button',tabindex:0,'aria-label':'Developer information',style:'cursor:pointer'}));R(small,{x:1196,y:151,width:228,height:93,rx:5,fill:'#06142c',stroke:'#2b6fae','stroke-width':1.5});
T(small,1310,163,'DEVELOPED BY',10,'#8fdcff');logo(small,1228,186,1);T(small,1310,180,'SASI',20,'#fff');T(small,1310,197,'DEVELOPERS',11,'#4aa8ff');T(small,1310,216,'NAHOM ZEWGE \u00b7 SE/CEO',13,'#fff');T(small,1310,233,'+251 911 898 184',13,'#dbefff');
/* card in the middle screen */
small.setAttribute('transform','translate(770,148) scale(.6) translate(-1310,-197.5)');setTimeout(function(){var r=small.querySelector('rect');r.setAttribute('fill','#041230');r.setAttribute('fill-opacity',.85);r.setAttribute('stroke','#2aa8ff');svg.appendChild(small);if(big.parentNode===svg)svg.appendChild(big)},0);
if(true){setTimeout(function(){var b=el('button','pointer-events:auto;position:absolute;right:8px;bottom:8px;padding:9px 16px;border-radius:10px;border:2px solid #ffd21f;background:#07306b;color:#fff;font:800 14px Arial;cursor:pointer','\u2b07 Download mixer',layer);b.type='button';b.onclick=function(){download()};azSide(b,matchMedia('(pointer:fine)').matches?3:2,'M12 4v11M7 11l5 5 5-5M5 20h14','Download');/* download stays */doneCheck();setInterval(doneCheck,60000);setInterval(function(){if(b.parentNode!==layer)layer.appendChild(b);b.style.display=get('az_dj_done')==='1'?'none':'flex';b.style.visibility='visible';b.style.opacity='1'},1000)},0)}
var big=k(n('g',{style:'display:none;cursor:pointer'}));R(big,{x:0,y:6,width:1540,height:974,fill:'#02060d','fill-opacity':.85});R(big,{x:470,y:260,width:600,height:440,rx:28,fill:'#06142c',stroke:'#2aa8ff','stroke-width':3});
T(big,770,310,'DEVELOPED BY',24,'#8fdcff');logo(big,640,400,3.6);T(big,845,385,'SASI',64,'#fff');T(big,845,435,'DEVELOPERS',30,'#4aa8ff');T(big,770,505,'NAHOM ZEWGE \u00b7 SE/CEO',34,'#fff');
var a=k(n('a',{href:'tel:+251911898184'},big));R(a,{x:600,y:545,width:340,height:60,rx:30,fill:'#0b2442',stroke:'#2aa8ff'});T(a,770,575,'\u260e +251 911 898 184',28,'#fff');T(big,770,660,'\u00a9 2026 Azmari. All rights reserved.',20,'#9fb8e0');
var show=function(v){big.style.display=v?'':'none';if(v)svg.appendChild(big)};var zs=.6,zraf,ztimer,zbig=false;
/* tag-stable: the tag is its own layer, so the moving screen never repaints it */
var tag,back; /* tag-deep: at rest it sits behind the screen lines */
function placeTag(){if(!tag)return;var W=parseFloat(layer.style.width),H=parseFloat(layer.style.height),k=Math.min(W/1540,H/974),w=684*k,h=279*k;
var st=tag.style;st.width=w+'px';st.height=h+'px';st.left=((W-1540*k)/2+770*k-w/2)+'px';st.top=((H-974*k)/2+142*k-h/2)+'px';st.transform='translate(0px,'+(zbig?302*k:0)+'px) scale('+(zbig?1:.2)+')'}
function zoomCard(on,ms){zbig=on;clearTimeout(ztimer);if(on)ztimer=setTimeout(function(){zoomCard(false)},ms||10000);if(tag){tag.style.transition='transform .6s ease-out,opacity '+(on?'.2s':'.2s .45s');tag.style.opacity=on?1:0;back.style.transition='opacity '+(on?'.2s':'.2s .45s');back.style.opacity=on?0:.45}placeTag()}
function makeTag(){tag=D.createElement('div');tag.setAttribute('role','button');tag.setAttribute('tabindex','0');tag.setAttribute('aria-label','Developer information');tag.style.cssText='position:absolute;pointer-events:auto;cursor:pointer;transform-origin:50% 50%;-webkit-backface-visibility:hidden;backface-visibility:hidden';
var v=D.createElementNS(NS,'svg');v.setAttribute('viewBox','1195 150 230 95');v.setAttribute('width','100%');v.setAttribute('height','100%');v.style.display='block';while(small.firstChild)v.appendChild(small.firstChild);small.remove();tag.appendChild(v);tag.style.opacity=0;
back=D.createElementNS(NS,'g');back.setAttribute('data-k',1);back.setAttribute('transform','translate(770,148) scale(.6) translate(-1310,-197.5)');back.setAttribute('pointer-events','none');[].forEach.call(v.childNodes,function(c){back.appendChild(c.cloneNode(true))});var br=back.querySelector('rect');br.setAttribute('fill-opacity',.3);br.setAttribute('stroke-opacity',.25);back.style.opacity=.45;svg.insertBefore(back,skinG.nextSibling);layer.appendChild(tag);
tag.addEventListener('click',function(){zoomCard(!zbig)});tag.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();zoomCard(!zbig)}});
addEventListener('resize',function(){tag.style.transition='none';placeTag()});placeTag()}
var intro7=setInterval(function(){if((artOk||tries>3)&&root.style.display!=='none'&&layer&&layer.style.width){clearInterval(intro7);makeTag();tag.offsetWidth;zoomCard(true,7000)}},300);
big.addEventListener('click',function(e){if(!a.contains(e.target))show(false)})})();
 setInterval(function(){if(root.style.display==='none')return;var slow=matchMedia('(pointer:coarse)').matches&&(window.azTick=(window.azTick||0)+1)%5;clockShow();ch.forEach(function(c){var v=c.rev;if(v){var now=ac.currentTime;v.p=Math.max(0,v.p-(now-v.t)*c.a.playbackRate);v.t=now;v.n.playbackRate.value=c.a.playbackRate;c.a.currentTime=v.p;c.turn&&c.turn(-6);if(!v.p)stopRev(c)}var a=c.a;if(c.loop&&a.currentTime>=c.loop.at+c.loop.len)a.currentTime=c.loop.at;if(!slow)c.meter(ac&&!a.paused?avg(c.an).v:0);c.showPlay()});if(slow)return;
  info.forEach(function(v,i){var c=ch[i],y=i?190:118,p=c.a.duration?c.a.currentTime/c.a.duration:0;v.name.textContent=c.name;v.time.textContent=time(c.a.currentTime);v.bpm.textContent=(c.bpm?(c.bpm*c.a.playbackRate).toFixed(1):'--')+' BPM';v.wave.setAttribute('d',(c.peaks||[]).map(function(m,j){return'M'+(590+((j-p*200)*3.6+179))+' '+(y-m*30)+'v'+(m*60+1)}).filter(function(q){var x=+q.slice(1,q.indexOf(' '));return x>590&&x<950}).join('')||'M592 '+y+'h356')});
  var p=ch[0].a.duration?ch[0].a.currentTime/ch[0].a.duration:0;over.forEach(function(r,j){r.setAttribute('opacity',j/94<p?1:.35)});
  if(ac){var o=avg(M.an);lm.forEach(function(f,j){f(o.v*(j%2?.95:1))});spec.forEach(function(r,j){var h=4+Math.min(255,o.d[j*3+2])*.29;r.setAttribute('y',238-h);r.setAttribute('height',h)})}},40);

 /* skin: the artwork is the face; drawn parts become invisible touch areas */
 var first=svg.querySelector('defs').nextSibling,g=n('g',{display:'none'});skinG=g;svg.insertBefore(g,first);var cl=n('clipPath',{id:'body'},svg.querySelector('defs'));n('polygon',{points:'466,8 1068,8 1100,119 1430,132 1466,298 1488,312 1540,866 1486,922 1350,934 1310,978 232,978 192,934 54,922 0,866 52,312 76,298 112,132 442,119'},cl);n('image',{href:BG,width:1536,height:1024,'clip-path':'url(#body)'},g);/* cover stray painted lights around the LED strip */[[478,222,584,14],[478,222,15,33],[1048,222,15,33],[478,248,584,6]].forEach(function(q){n('rect',{x:q[0],y:q[1],width:q[2],height:q[3],fill:'#02050c','pointer-events':'none'},g)});
 [[524,64,84,36],[958,64,84,36],[588,92,364,134],[606,64,324,30],[492,205,84,18],[966,205,84,18],[488,233,566,17],[126,150,210,90],[952,31,46,19],[500,28,142,24],[480,352,82,44]].forEach(function(q){n('rect',{x:q[0],y:q[1],width:q[2],height:q[3],rx:4,fill:'#05080f'},g)});
 var keep=[info[0].name,info[0].time,info[0].bpm,info[1].name,info[1].time,info[1].bpm,clock];
 [].forEach.call(svg.querySelectorAll('rect,circle,polygon,path,line,text'),function(e){if(g.contains(e)||e.closest('defs')||e.hasAttribute('data-k')||keep.indexOf(e)>=0)return;var t=e.textContent;if(e.tagName==='text'){if(!/REC|SAVE|✕|ECHO|REVERB|DELAY|FLANGER|FILTER|BEAT$/.test(t)||+e.getAttribute('x')>900&&+e.getAttribute('x')<1100)hidden.push(e)}else if(!e.hasAttribute('opacity')&&!(e.tagName==='rect'&&+e.getAttribute('y')<55&&+e.getAttribute('height')<36))hidden.push(e)});
 library();keys();padStudio();addEventListener('resize',fit)}
var layer,XF;
function place(w){var W=parseFloat(layer.style.width),H=parseFloat(layer.style.height),k=Math.min(W/1540,H/974);w.style.left=(W-1540*k)/2+(w.d%2?772:490)*k+'px';w.style.top=(H-974*k)/2+(w.d>1?150:56)*k+'px';w.style.width=280*k+'px';w.style.height=94*k+'px'}
function el(t,css,text,p){var e=D.createElement(t);e.style.cssText=css;if(text)e.textContent=text;p.appendChild(e);return e}
var yt=[],mst;
function stopYT(){[0,1,2,3].forEach(function(d){if(yt[d]){yt[d].box.remove();yt[d]=null}})}
/* matching side buttons, stacked under Library */
/* az-phone-look */
(function(){var c=document.createElement('style');c.textContent='@media (pointer:coarse){.azside{width:var(--azw,52px)!important;height:44px!important;left:3px!important;top:calc(5px + var(--s)*49px)!important;flex-direction:column!important;justify-content:center!important;gap:3px!important;padding:1px!important;font-size:8.5px!important;overflow:hidden}}';document.head.appendChild(c)})();
function azSide(b,slot,icon,label){
  b.classList.add('azside');setTimeout(function(){b.style.setProperty('--s',slot)},0);
  b.style.cssText='margin:0;pointer-events:auto;position:absolute;left:8px;top:'+(8+slot*36)+'px;width:132px;height:30px;box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:0 10px;border-radius:7px;border:1px solid #2b6fae;background:linear-gradient(#0c2547,#061329);color:#dbefff;font:600 12px Arial,sans-serif;white-space:nowrap;cursor:pointer';
  b.innerHTML='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#35d6ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><path d="'+icon+'"/></svg><span>'+label+'</span>'}
/* compact Library panel */
function azTidy(box,add,link,note,list,auto,dirb){
  var st=D.createElement('style');st.textContent=[
  '#azlib{width:320px!important;padding:0 12px 10px!important;border:1px solid #2b6fae!important;border-radius:12px!important;background:#071226!important;box-shadow:0 10px 30px #000a!important;text-align:left}',
  '#azlib button{margin:0!important;height:28px;padding:0 8px!important;border-radius:6px!important;border:1px solid #24507f!important;background:#0c2547!important;color:#dbefff!important;font:600 12px Arial,sans-serif!important;white-space:nowrap;cursor:pointer}',
  '#azlib button:hover{border-color:#35d6ff!important}',
  '#azlib .azl-head{position:sticky;top:0;z-index:1;display:flex;justify-content:space-between;align-items:center;padding:10px 0 8px;background:#071226;font:700 14px Arial,sans-serif}',
  '#azlib .azl-head button{width:28px}',
  '#azlib .azl-row{display:flex;align-items:center;gap:6px}',
  '#azlib .azl-row>button{flex:1}',
  '#azlib .azl-row>span{font-size:11px;color:#8fb4e8;white-space:nowrap}',
  '#azlib input:not([type=file]){margin:8px 0!important;height:32px;padding:0 10px!important;border-radius:6px;border:1px solid #24507f;background:#020812;color:#fff;font-size:13px!important}',
  '@media (pointer:coarse){#azlib input:not([type=file]){font-size:16px!important}}',
  '#azlib .azl-list{margin-top:10px!important}',
  '#azlib .azl-list>div{display:grid!important;grid-template-columns:repeat(4,44px) 1fr 28px;gap:4px!important;padding:8px 0!important;border-bottom:0!important;border-top:1px solid #16325c}',
  '#azlib .azl-list span{grid-column:1/-1;font-size:12px}',
  '#azlib .azl-list button{height:24px;font-size:11px!important}',
  '#azlib .azl-list button:last-child{grid-column:6;font-size:0!important;border-color:transparent!important;background:none!important}',
  '#azlib .azl-list button:last-child:after{content:"\\2715";font-size:13px;color:#ff6b81}'].join('');
  D.head.appendChild(st);
  function row(){var d=D.createElement('div');d.className='azl-row';return d}
  var head=D.createElement('div');head.className='azl-head';head.textContent='Library';
  var x=el('button','','\u2715',head);x.type='button';x.setAttribute('aria-label','Close library');x.onclick=function(){box.style.display='none'};
  var top=row(),yt=row(),tag=D.createElement('span');tag.textContent='YouTube to';yt.appendChild(tag);
  [].filter.call(box.children,function(b){return /^YT/.test(b.textContent)}).forEach(function(b){b.textContent=b.textContent.replace(/^YT\W+/,'');yt.appendChild(b)});
  add.textContent='+ Add songs';dirb.textContent='Add folder';
  [add,dirb,auto].forEach(function(b){top.appendChild(b)});
  [head,top,link,yt,note,list].forEach(function(e){box.appendChild(e)});
  list.className='azl-list';
  [].forEach.call(box.querySelectorAll('button'),function(b){b.type='button'})}

/* pro buttons: split cue, master cue, auto fade, brake and start-up knobs */
function motor(c){var a=c.a;
  if(c.ramp){clearInterval(c.ramp);c.ramp=0;a.preservesPitch=true;rate(c);if(!c.braking)a.pause();else if(a.paused)a.play();return}
  var braking=!a.paused,T=((braking?c.brakeT:c.startT)||{v:0}).v*3000;
  if(T<60||!(a instanceof HTMLMediaElement)){if(braking)a.pause();else a.play();return}
  var full=a.defaultPlaybackRate,t0=Date.now();c.braking=braking;a.preservesPitch=false;
  if(!braking){a.playbackRate=.07;a.play()}
  c.ramp=setInterval(function(){var k=Math.min(1,(Date.now()-t0)/T);a.playbackRate=Math.max(.07,full*(braking?1-k:k));
    if(k===1){clearInterval(c.ramp);c.ramp=0;if(braking)a.pause();a.preservesPitch=true;rate(c)}},30)}
function extra(){
  var fading,cueOn=false,mc;
  function button(x,y,w,h,label,color,fn){var r=K(btn(x,y,w,h,'',color,fn)),t=K(r.nextSibling);t.textContent=label;t.setAttribute('font-size',8.5);return r}
  function mark(r,on){r.setAttribute('fill',on?'#12579e':'#081427')}
  function fade(to){
    if(fading){clearInterval(fading);fading=0;return say('Auto fade stopped')}
    var c=ch[to],from=xf,last=xf,t0=Date.now();if(c.a.src&&c.a.paused)c.play();say('Fading to deck '+'AB'[to]);
    fading=setInterval(function(){var k=Math.min(1,(Date.now()-t0)/5000);
      if(Math.abs(xf-last)>.001){clearInterval(fading);fading=0;return}
      XF.set(from+(to-from)*k);last=xf;if(k===1){clearInterval(fading);fading=0}},30)}
  var sp=button(606.5,600,30,28,'SPLIT','#35d6ff',function(){route(split?'':'split');var s=root.querySelector('select');if(s)s.value=split?'split':'';mark(sp,!!split)});
  var mq=button(948,600,30,28,'M.CUE','#ff9a1f',function(){cueOn=!cueOn;if(!mc){mc=G(0);M.out.connect(mc);mc.connect(M.cue)}mc.gain.value=cueOn?1:0;mark(mq,cueOn);say('Master in headphones '+(cueOn?'on':'off'))});
  button(606.5,630,33,20,'\u25c0 FADE','#1684ff',function(){fade(0)});
  button(948,630,33,20,'FADE \u25b6','#1684ff',function(){fade(1)});
  function small(x,y,name,p){
    var turn=cap(x,y,9),hit=circ(x,y,17,'transparent');K(hit);p.views.push(function(v){turn(v*270-135)});turn(p.v*270-135);
    K(txt(x,y+20,name,9,'#dbefff'));
    drag(hit,function(a,dx,dy){p.set(p.v-(dy-dx)/160);say(name+' '+(p.v?(p.v*3).toFixed(1)+' s':'off'))});hit.ondblclick=function(){p.set(0);say(name+' off')}}
  [0,1].forEach(function(i){var c=ch[i];c.brakeT=param(0,function(){});c.startT=param(0,function(){});
    small(i?1380:162,660,'BRAKE',c.brakeT);small(i?1080:466,658,'START',c.startT)})}
/* red LED clock, 12-hour */
function ledClock(){
  function add(tag,a){a['pointer-events']='none';return P(tag,a)}
  add('rect',{x:923,y:25,width:92,height:29,rx:5,fill:'#0b0204',stroke:'#4a1218','stroke-width':1.2});
  var H=['M2 0h8','M12 2v7','M12 13v7','M2 22h8','M0 13v7','M0 2v7','M2 11h8'],MAP=['012345','12','01643','01623','5612','05623','054326','012','0123456','012356'];
  var digits=[928,943,964,979].map(function(x){return H.map(function(d){return add('path',{d:d,transform:'translate('+x+' 28.5)',fill:'none',stroke:'#2a080b','stroke-width':2.6,'stroke-linecap':'round'})})});
  [35.5,43.5].forEach(function(y){add('circle',{cx:959.5,cy:y,r:1.7,fill:'#ff2b3a'})});
  var half=K(txt(1004,44,'',9,'#ff2b3a'));half.style.setProperty('font-family','Arial,Helvetica,sans-serif','important');half.style.setProperty('font-weight','800','important');
  function show(){var now=new Date(),h=now.getHours()%12||12,m=now.getMinutes(),t=[h>9?1:-1,h%10,Math.floor(m/10),m%10];
    digits.forEach(function(seg,i){seg.forEach(function(e,j){e.setAttribute('stroke',t[i]>=0&&MAP[t[i]].indexOf(j)>=0?'#ff2b3a':'#2a080b')})});
    half.textContent=now.getHours()<12?'AM':'PM'}
  show();return show}
/* stems: VOCAL OFF removes only centred voice-range sound, instruments on the sides stay */
function voxWorklet(){
  var N=2048,H=1024,cos=[],sin=[],win=[],band=[];
  for(var i=0;i<N;i++){win[i]=Math.sin(Math.PI*(i+.5)/N);if(i<N/2){cos[i]=Math.cos(2*Math.PI*i/N);sin[i]=Math.sin(2*Math.PI*i/N)}}
  for(var k=0;k<=N/2;k++){var f=k*sampleRate/N;band[k]=Math.max(0,Math.min(1,(f-120)/60,(8000-f)/2500))}
  function fft(re,im,inv){var i,j,k,b,t,len;for(i=1,j=0;i<N;i++){for(b=N>>1;j&b;b>>=1)j^=b;j|=b;if(i<j){t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
    for(len=2;len<=N;len<<=1){var h=len>>1,step=N/len;for(i=0;i<N;i+=len)for(k=0;k<h;k++){var c=cos[k*step],s=inv?sin[k*step]:-sin[k*step],a=i+k,d=a+h,xr=re[d]*c-im[d]*s,xi=re[d]*s+im[d]*c;re[d]=re[a]-xr;im[d]=im[a]-xi;re[a]+=xr;im[a]+=xi}}}
  function buf(n){return new Float32Array(n)}
  var T=11,W=8,tmp=new Float32Array(64);
  function median(a,n){for(var i=1;i<n;i++){var v=a[i],j=i-1;while(j>=0&&a[j]>v){a[j+1]=a[j];j--}a[j+1]=v}return a[n>>1]}
  function low(a,n){median(a,n);return a[Math.floor(n*.4)]}
  function drumGains(self,L,R){var k,j,n,M=N/2+1,mag=self.mag,hist=self.hist;
    for(k=0;k<M;k++)mag[k]=Math.sqrt(L.re[k]*L.re[k]+L.im[k]*L.im[k]+R.re[k]*R.re[k]+R.im[k]*R.im[k]);
    for(k=0;k<M;k++){hist[k*T+self.t]=mag[k];for(j=0;j<T;j++)tmp[j]=hist[k*T+j];var held=low(tmp,T);
      for(n=0,j=Math.max(0,k-W);j<=Math.min(M-1,k+W);j++)tmp[n++]=mag[j];var wide=median(tmp,n);
      var p=wide*wide/(wide*wide+held*held+1e-12);if(k<10&&mag[k]>1.6*held)p=1;
      self.gain[k]=1-Math.max(0,Math.min(1,(p-.2)/.35))}
    self.t=(self.t+1)%T}
  registerProcessor('nahi-vox',class extends AudioWorkletProcessor{
    constructor(){super();this.n=128*Math.floor(Math.random()*8);this.used=false;var self=this;this.t=0;this.vocal=false;this.beat=false;this.mag=buf(N/2+1);this.gain=buf(N/2+1);this.hist=buf((N/2+1)*21);this.port.onmessage=function(e){self.vocal=e.data.vocal;self.beat=e.data.beat;self.only=e.data.only};/* strong vocal only */this.c=[0,1].map(function(){return{x:buf(N),fresh:buf(H),acc:buf(N),ready:buf(H),re:buf(N),im:buf(N)}})}
    frame(){var c=this.c,i,k;c.forEach(function(q){q.x.copyWithin(0,H);q.x.set(q.fresh,N-H);for(var i=0;i<N;i++){q.re[i]=q.x[i]*win[i];q.im[i]=0}fft(q.re,q.im)});
      var L=c[0],R=c[1];
      if(this.beat||this.only)drumGains(this,L,R);
      for(k=0;k<=N/2;k++){var a=L.re[k],b=L.im[k],d=R.re[k],e=R.im[k],p=a*a+b*b+d*d+e*e,same=p>1e-12?2*(a*d+b*e)/p:0;
        var m=(this.vocal||this.only)?Math.max(0,Math.min(1,(same-.7)/.25))*band[k]:0;
        var vr=m*(a+d)/2,vi=m*(b+e)/2;if(this.only){L.re[k]=R.re[k]=vr;L.im[k]=R.im[k]=vi}else{L.re[k]-=vr;L.im[k]-=vi;R.re[k]-=vr;R.im[k]-=vi}
        if(this.beat||this.only){var g=this.gain[k];L.re[k]*=g;L.im[k]*=g;R.re[k]*=g;R.im[k]*=g}
        if(k&&k<N/2){var j=N-k;L.re[j]=L.re[k];L.im[j]=-L.im[k];R.re[j]=R.re[k];R.im[j]=-R.im[k]}}
      c.forEach(function(q){fft(q.re,q.im,true);for(i=0;i<N;i++)q.acc[i]+=q.re[i]/N*win[i];q.ready.set(q.acc.subarray(0,H));q.acc.copyWithin(0,H);q.acc.fill(0,N-H)})}
    process(inputs,outputs){var inp=inputs[0],out=outputs[0],len=out[0].length;/* idle when off */if(!this.vocal&&!this.beat&&!this.only){if(this.used){this.used=false;this.hist.fill(0);this.c.forEach(function(q){q.x.fill(0);q.fresh.fill(0);q.acc.fill(0);q.ready.fill(0)})}return true}this.used=true;
      for(var i=0;i<len;i++){for(var h=0;h<2;h++){var q=this.c[h];out[h][i]=q.ready[this.n];q.fresh[this.n]=inp[h]?inp[h][i]:inp[0]?inp[0][i]:0}
        if(++this.n===H){this.n=0;this.frame()}}
      return true}})}
function stemUnit(src,dest){
  function filt(type,f){var b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=-3.01;return b}
  function chain(from,list){list.forEach(function(q){from.connect(q);from=q});return from}
  var inp=G(1);inp.channelCount=2;inp.channelCountMode='explicit';src.connect(inp);
  var dry=G(1),noVox=G(0),aca=G(0),bass=[filt('highpass',20),filt('highpass',20)],sum=G(1),ready=false,last={},node;
  inp.connect(dry);dry.connect(sum);noVox.connect(sum);
  var split=ac.createChannelSplitter(2),mid=G(1),l=G(.5),r=G(.5);inp.connect(split);split.connect(l,0);split.connect(r,1);l.connect(mid);r.connect(mid);
  /* acapella: only the centre of the voice range */
  var vox=chain(mid,[filt('highpass',180),filt('highpass',180),filt('lowpass',6500),filt('lowpass',6500)]);vox.connect(aca);aca.connect(sum);
  chain(sum,bass).connect(dest);
  function set(state){last=state;var t=ac.currentTime,v=(state.vocal||state.beat||state.aca)&&ready?1:0,a=state.aca&&!ready?1:0;if(node)node.port.postMessage({vocal:!!state.vocal,beat:!!state.beat,only:!!state.aca});
    dry.gain.setTargetAtTime(v||a?0:1,t,.02);noVox.gain.setTargetAtTime(v,t,.02);aca.gain.setTargetAtTime(a,t,.02);
    bass.forEach(function(b){b.frequency.setTargetAtTime(state.bass?220:20,t,.02)})}
  if(ac.audioWorklet){
    if(!ac.voxModule)ac.voxModule=ac.audioWorklet.addModule(URL.createObjectURL(new Blob(['('+voxWorklet+')()'],{type:'text/javascript'})));
    ac.voxModule.then(function(){var w=new AudioWorkletNode(ac,'nahi-vox',{outputChannelCount:[2]});inp.connect(w);w.connect(noVox);node=w;ready=true;set(last)},function(){say('Vocal off is not supported in this browser')})}
  return set}
function stemPanel(){
  function words(x,y,t,size,fill){var e=K(txt(x,y,t,size,fill));[['font-family','Arial,Helvetica,sans-serif'],['font-weight','800']].forEach(function(q){e.style.setProperty(q[0],q[1],'important')});return e}
  /* one panel for both decks */
  /* built-in look */P('rect',{x:1202,y:143,width:218,height:103,fill:'#03060f','pointer-events':'none'});P('path',{d:'M1204 169H1418M1225 205H1418M1224 172V240',fill:'none',stroke:'#6b7585','stroke-width':1,'stroke-linecap':'round','pointer-events':'none'});
  words(1311,158,'STEMS',12,'#dbefff');
  [0,1].forEach(function(i){var y=i?222:188,all={};words(1214,y,'AB'[i],14,'#35d6ff');
    [['vocal','VOCAL','OFF'],['beat','BEAT','OFF'],['aca','VOCAL','ONLY'],['bass','BASS','OFF']].forEach(function(d,j){var x=1249+j*48;
      var r=K(btn(x,y,45,30,'','#35d6ff',function(){var c=ch[i],o=ch[i+2];/* stems both channels */if(yt[i]&&yt[i+2])return say('YouTube: stems work on song files only');
        var k=d[0],st=c.stems||(c.stems={});st[k]=!st[k];if(st[k]&&(k==='vocal'||k==='beat'))st.aca=false;if(st[k]&&k==='aca')st.vocal=st.beat=false;
        o.stems=st;[c,o].forEach(function(x){if(x.stem)x.stem(st)});for(var q in all)all[q].setAttribute('fill',st[q]?'#1684ff':'#081427');say('AB'[i]+' '+d[1]+' '+d[2]+(st[k]?' on':' cancelled'))}));
      r.setAttribute('rx',3);r.setAttribute('stroke','#44536e');r.setAttribute('stroke-width',1);r.style.filter='none';r.nextSibling.textContent='';all[d[0]]=r;words(x,y-5.5,d[1],9.5,'#fff');words(x,y+6.5,d[2],9.5,'#fff')})})}
/* load your own samples (saved in this browser) */
var padChoose;
function padStudio(){
  var stock=PADS.map(function(p){return p.slice()}),db,box,pick=D.createElement('input'),target,tab=0;
  pick.type='file';pick.accept='audio/*';pick.style.display='none';root.appendChild(pick);
  function store(mode,fn){if(db)try{fn(db.transaction('pads',mode).objectStore('pads'))}catch(e){}}
  function use(k,name,data){var f='my:'+k,n=name.replace(/\.[^.]+$/,'').slice(0,9).toUpperCase();if(n==='CLAP'||n==='-'||!n)n='MY '+(k%8+1);
    padStop(k);delete padBuf[f];padRaw[f]=Promise.resolve(data);PADS[k]=[n,f];padName(k);draw()}
  function reset(k){padStop(k);delete padRaw['my:'+k];delete padBuf['my:'+k];PADS[k]=stock[k].slice();store('readwrite',function(s){s['delete'](k)});padName(k);draw()}
  padChoose=function(k){target=k;pick.value='';pick.click()};
  pick.onchange=function(){var file=pick.files[0],k=target;if(!file)return;audio();
    if(file.size>15e6)return say('File is too big (15 MB max)');
    file.arrayBuffer().then(function(data){
      ac.decodeAudioData(data.slice(0),function(){use(k,file.name,data);store('readwrite',function(s){s.put({name:file.name,data:data},k)});say('Loaded '+PADS[k][0])},function(){say('This file cannot be played')})})};
  function small(text,parent,fn){var b=el('button','margin:0;padding:6px 8px;border-radius:6px;border:1px solid #2b6fae;background:#0c2547;color:#dbefff;font:600 12px Arial;cursor:pointer',text,parent);b.type='button';b.onclick=fn;return b}
  function draw(){if(!box||box.style.display==='none')return;box.textContent='';
    var head=el('div','display:flex;gap:6px;align-items:center;margin-bottom:10px','',box);
    el('div','flex:1;font:700 14px Arial','Load samples',head);
    for(var b=0;b<PADS.length/16;b++)(function(b){var t=small('Bank '+(b+1),head,function(){tab=b;draw()});if(b===tab)t.style.background='#12579e'})(b);
    small('\u2715',head,function(){box.style.display='none'});
    var cols=el('div','display:flex;gap:10px','',box);
    [0,1].forEach(function(i){var col=el('div','flex:1;min-width:0','',cols);el('div','font:700 12px Arial;color:#7fd0ff;margin-bottom:4px','Deck '+'AB'[i],col);
      for(var j=0;j<8;j++)(function(k,j){var row=el('div','display:flex;gap:4px;margin-bottom:4px','',col),n=PADS[k][0];
        var m=small((j+1)+'  '+(n==='-'?'+ Load':n),row,function(){padChoose(k)});m.style.cssText+=';flex:1;min-width:0;text-align:left;overflow:hidden;white-space:nowrap';
        if(PADS[k][1]==='my:'+k)small('\u21ba',row,function(){reset(k)}).title='Put the original back'})(tab*16+i*8+j,j)});
    el('div','font-size:11px;color:#8fb4e8;margin-top:6px','Click a pad to choose a sound. It stays on this device.',box)}
  box=el('div','display:none;z-index:6;pointer-events:auto;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:440px;max-width:96%;max-height:94%;overflow:auto;box-sizing:border-box;padding:12px;background:#071226;border:1px solid #2b6fae;border-radius:12px;color:#fff;font:12px Arial','',layer);
  var open=el('button','','',layer);open.type='button';azSide(open,matchMedia('(pointer:fine)').matches?3:2,'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM16.5 13v7M13 16.5h7','Samples');
  open.onclick=function(){box.style.display=box.style.display==='none'?'block':'none';draw()};
  /* right-click a sampler pad to load a sound */
  function padAt(e){for(var i=0;i<2;i++){var c=ch[i],j=(c.pads||[]).indexOf(e.target);if(j>=0&&c.mode===3)return (c.bank||0)*16+i*8+j}return -1}
  svg.addEventListener('pointerdown',function(e){if((e.button===2||e.ctrlKey)&&padAt(e)>=0)e.stopPropagation()},true);
  svg.addEventListener('contextmenu',function(e){var k=padAt(e);if(k>=0){e.preventDefault();padChoose(k)}});
  try{var q=indexedDB.open('az-pads',1);q.onupgradeneeded=function(){q.result.createObjectStore('pads')};
    q.onsuccess=function(){db=q.result;store('readonly',function(s){s.openCursor().onsuccess=function(e){var c=e.target.result;if(!c)return;if(c.key<PADS.length)use(c.key,c.value.name,c.value.data);c['continue']()}})}}catch(e){}
}
function library(){layer=el('div','','',root);var songs=[],db,mem=0;
 var B='pointer-events:auto;cursor:pointer;border:1.5px solid #1fc8ff;border-radius:7px;background:#07306b;color:#fff;font:700 13px Arial,sans-serif;padding:8px 11px';
 var open=el('button',B+';position:absolute;left:8px;top:8px','☰ Library ▾',layer);open.id='azlib-btn';azSide(open,0,'M4 6h16M4 12h16M4 18h16','Library');
 var box=el('div','pointer-events:auto;z-index:5;position:absolute;left:6px;top:46px;width:384px;max-width:94%;max-height:70%;overflow:auto;touch-action:auto;display:none;box-sizing:border-box;padding:12px;background:#06122c;border:2px solid #1fc8ff;border-radius:10px;box-shadow:0 0 18px #1684ff88;color:#fff;font:13px Arial,sans-serif','',layer);box.id='azlib';
 var add=el('button',B,'＋ Add songs',box);
 var link=el('input','display:block;width:100%;box-sizing:border-box;margin:10px 0 8px;padding:9px;font-size:16px','',box);link.placeholder='Paste a YouTube link';link.onkeydown=function(e){e.stopPropagation()};
 [0,1,2,3].forEach(function(d){var b=el('button',B+';margin-right:5px','YT → CH '+(d+1),box);b.onclick=function(){youtube(d,link.value)}});
 function drop(d){if(!yt[d])return;var c=ch[d];yt[d].box.remove();yt[d]=null;c.a=c.el;c.el=null;c.name='No track'}
 ch.forEach(function(c){var L=c.load;c.load=function(q){if(q)drop(c.i);L(q)}});
 var note=el('div','color:#ffd21f;margin-top:6px','',box),list=el('div','margin-top:6px;border-top:1px solid #16407a','',box);
 var f=el('input','display:none','',box);f.type='file';f.multiple=true;
  /* extra master screen: muted copies of the deck videos, cross-faded */
 var mv={on:true,m:[]};
 function mvBuild(){if(mv.box)return;
  var b=mv.box=el('div','pointer-events:auto;position:absolute;left:30%;top:8%;width:360px;max-width:80%;background:#000;border:2px solid #1fc8ff;border-radius:12px;overflow:hidden;box-shadow:0 8px 30px #000;z-index:60','',layer);
  var h=el('div','padding:7px;text-align:center;background:#06142e;color:#35d6ff;font:700 12px Arial;cursor:move;touch-action:none;user-select:none','\u2630 MASTER VIDEO (drag)',b),p;
  mv.stage=el('div','position:relative;width:100%;padding-top:56.25%;pointer-events:none','',b);
  h.onpointerdown=function(e){e.preventDefault();h.setPointerCapture(e.pointerId);p=[e.clientX,e.clientY,b.offsetLeft,b.offsetTop]};
  h.onpointermove=function(e){if(!p)return;var dx=e.clientX-p[0],dy=e.clientY-p[1],x=p[2]+(rot?dy:dx),y=p[3]+(rot?-dx:dy);b.style.left=Math.max(0,Math.min(x,layer.clientWidth-b.offsetWidth))+'px';b.style.top=Math.max(0,Math.min(y,layer.clientHeight-b.offsetHeight))+'px'};
  h.onpointerup=h.onpointercancel=function(){p=null};
  var cx9=el('button','float:right;margin:-4px 0 -4px 6px;padding:3px 9px;border-radius:7px;border:1px solid #ff6b6b;background:#3a0d14;color:#fff;font:700 12px Arial;cursor:pointer','\u2715',h);cx9.setAttribute('aria-label','Close master video');cx9.onpointerdown=function(e){e.stopPropagation()};cx9.onclick=function(){mv.on=false;mvSync()};
  var o=el('button','float:right;margin:-4px 0;padding:3px 8px;border-radius:7px;border:1px solid #1fc8ff;background:#07306b;color:#fff;font:700 11px Arial;cursor:pointer','\u2197 Own window',h);
  o.onpointerdown=function(e){e.stopPropagation()};
  o.onclick=function(){mv.win=window.open((/\/mixer\//.test(location.pathname)?'../':'')+'video-screen.html','azvideo','width=640,height=360,resizable=yes');if(mv.win){mv.on=false;mvSync()}};
  var g=el('div','position:absolute;right:0;bottom:0;width:34px;height:34px;cursor:nwse-resize;touch-action:none;color:#35d6ff;font:700 24px/34px Arial;text-align:right;z-index:2','\u25e2',b),z;
  g.onpointerdown=function(e){e.preventDefault();g.setPointerCapture(e.pointerId);z=[e.clientX,e.clientY,b.offsetWidth,mv.stage.offsetHeight]};
  g.onpointermove=function(e){if(!z)return;var dx=e.clientX-z[0],dy=e.clientY-z[1];b.style.maxWidth='none';b.style.width=Math.max(220,z[2]+(rot?dy:dx))+'px';mv.stage.style.paddingTop='0';mv.stage.style.height=Math.max(100,z[3]+(rot?-dx:dy))+'px'};
  g.onpointerup=g.onpointercancel=function(){z=null};
  mv.btn=el('button','pointer-events:auto;position:absolute;left:8px;bottom:8px;z-index:61;padding:8px 12px;border-radius:10px;border:1px solid #1fc8ff;background:#06142e;color:#fff;font:700 12px Arial','\ud83c\udfac Master video',layer);
  mv.btn.onclick=function(){mv.on=!mv.on;mvSync()}}
 function mvSend(m,f,a){m.fr.contentWindow&&m.fr.contentWindow.postMessage(JSON.stringify({event:'command',func:f,args:a||[]}),'https://www.youtube.com')}
 function mvSync(){var any=yt.some(function(y){return y});if(!any&&!mv.box)return;mvBuild();mv.btn.style.display=any?'':'none';mv.box.style.display=any&&mv.on?'':'none';var list=[];
  [0,1,2,3].forEach(function(d){var y=yt[d],m=mv.m[d];if(m&&(!mv.on||!y||m.of!==y.fr)){m.fr.remove();m=mv.m[d]=null}if(!y||!mv.on)return;
   if(!m){var fr=el('iframe','position:absolute;left:0;top:0;width:100%;height:100%;border:0;opacity:0;transition:opacity .8s ease','',mv.stage);fr.allow='autoplay; encrypted-media';fr.referrerPolicy='strict-origin-when-cross-origin';
    m=mv.m[d]={fr:fr,of:y.fr,t:0,at:0,p:null,r:1};fr.onload=function(){fr.contentWindow.postMessage('{"event":"listening"}','https://www.youtube.com')};fr.src=y.fr.src.replace('autoplay=0','autoplay=0&mute=1&controls=0')}
   var now=Date.now(),r=ch[d].a.playbackRate||1;mvSend(m,'mute');
   if(m.p!==y.st.p){m.p=y.st.p;mvSend(m,y.st.p?'playVideo':'pauseVideo');m.at=0}
   if(m.r!==r){m.r=r;mvSend(m,'setPlaybackRate',[r])}
   if(y.st.p&&Math.abs(y.st.t-m.t)>1.2&&now-m.at>3000){m.at=now;mvSend(m,'seekTo',[y.st.t,true])}
   var v=y.st.p?Math.max(0,Math.min(1,ch[d].vol.v*ch[d].gain.v*2)*Math.cos((d%2?1-xf:xf)*Math.PI/2)):0;list.push([m,v<.001?0:v])});
  var some=list.some(function(q){return q[1]>0}),sum=0;list.forEach(function(q,i){var v=some?q[1]:(i===list.length-1?1:0);sum+=v;q[0].fr.style.opacity=v?v/sum:0})}
 addEventListener('message',function(e){if(e.origin!=='https://www.youtube.com')return;mv.m.forEach(function(m){if(!m||e.source!==m.fr.contentWindow)return;try{var i=JSON.parse(e.data).info;if(i&&i.currentTime!=null)m.t=i.currentTime}catch(x){}})});
 setInterval(function(){if(!document.hidden)mvSync()},500);
 setInterval(function(){if(!mv.win)return;if(mv.win.closed){mv.win=null;mv.on=true;return}
  var list=[0,1,2,3].map(function(d){var y=yt[d];if(!y)return null;return{src:y.fr.src,p:!!y.st.p,t:y.st.t,r:ch[d].a.playbackRate||1,v:Math.max(0,Math.min(1,ch[d].vol.v*ch[d].gain.v*2)*Math.cos((d%2?1-xf:xf)*Math.PI/2))}});
  mv.win.postMessage({azv:list},location.origin)},500);

 function youtube(d,url){var m=url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/);if(!m){note.textContent='Paste a full YouTube link first.';return}note.textContent='';audio();
  var c=ch[d];stopRev(c);if(yt[d])yt[d].box.remove();c.a.pause();c.el=c.el||c.a;c.buf=null;c.peaks=null;c.bpm=0;c.cue=0;c.cues=[];c.loop=null;c.sync=1;c.synced=false;syncLamps();c.name='YouTube';if(on&&d<2)auto.onclick();
  var w=el('div','pointer-events:auto;position:absolute;display:flex;flex-direction:column;background:#000;border:1px solid #1fc8ff;box-sizing:border-box','',layer);w.d=d;
  var bar=el('div','display:flex','',w),go=el('button',B+';flex:1;padding:0;font-size:11px','CH '+[1,3,2,4][d]+' ▶❚❚',bar),x=el('button',B+';padding:0 7px;font-size:11px','✕',bar),fr=el('iframe','flex:1;width:100%;min-height:0;border:0','',w);
  function cmd(f,v){fr.contentWindow&&fr.contentWindow.postMessage(JSON.stringify({event:'command',func:f,args:v||[]}),'https://www.youtube.com')}
  var st={t:0,d:0,r:1,p:false},want=1,p={src:url,get paused(){return !st.p},get duration(){return st.d},get currentTime(){return st.t},set currentTime(v){st.t=v;cmd('seekTo',[v,true])},get playbackRate(){return want},set playbackRate(v){want=v;cmd('setPlaybackRate',[v])},play:function(){st.p=true;cmd('playVideo')},pause:function(){st.p=false;cmd('pauseVideo')}};
  fr.allow='autoplay; encrypted-media';fr.referrerPolicy='strict-origin-when-cross-origin';fr.src='https://www.youtube.com/embed/'+m[1]+'?autoplay=0&rel=0&playsinline=1&enablejsapi=1';
  fr.onload=function(){fr.contentWindow.postMessage('{"event":"listening"}','https://www.youtube.com');p.playbackRate=want};
  c.a=p;rate(c);yt[d]={box:w,fr:fr,st:st};go.onclick=function(){audio();c.play()};x.onclick=function(){drop(d)};place(w);box.style.display='none';
  if(!songs.some(function(q){return q.yt===url}))save({name:'YouTube '+m[1],yt:url})}
 addEventListener('message',function(e){if(e.origin!=='https://www.youtube.com')return;yt.forEach(function(y,d){if(!y||e.source!==y.fr.contentWindow)return;var i;try{i=JSON.parse(e.data).info}catch(x){return}if(!i)return;if(i.currentTime!=null)y.st.t=i.currentTime;if(i.duration)y.st.d=i.duration;if(i.playerState!=null)y.st.p=i.playerState===1||i.playerState===3;if(i.videoData&&i.videoData.title){ch[d].name=i.videoData.title.slice(0,24);var s=songs.filter(function(q){return q.yt===ch[d].a.src})[0];if(s&&s.name!==ch[d].name){s.name=ch[d].name;if(db&&s.id>0)store('readwrite').put({id:s.id,name:s.name,yt:s.yt})}}})});
 setInterval(function(){yt.forEach(function(y,d){if(!y||!y.fr.contentWindow)return;var v=Math.round(100*Math.min(1,ch[d].vol.v*ch[d].gain.v*2)*Math.cos((d%2?1-xf:xf)*Math.PI/2)*mst.v);y.fr.contentWindow.postMessage(JSON.stringify({event:'command',func:'setVolume',args:[v]}),'https://www.youtube.com')})},250);
 function save(s){s.id=--mem;songs.push(s);if(!db)return warn();try{var o={name:s.name};if(s.yt)o.yt=s.yt;else o.file=s.file;var r=store('readwrite').add(o);r.onsuccess=function(){s.id=r.result};r.onerror=warn}catch(e){warn()}}
 var auto=el('button',B+';margin-top:8px;margin-right:5px','▶ Auto non-stop',box),dirb=el('button',B+';margin-top:8px','📁 Add folder',box),dir=el('input','display:none','',box),on=0,cur=0,idx=0,fading=0;
 dir.type='file';dir.webkitdirectory=true;dirb.onclick=function(){dir.click()};
 function next(d){var l=songs.filter(function(q){return q.file});ch[d].load(l[idx++%l.length].file);ch[d].auto=true;ch[d].a.play()}
 auto.onclick=function(){audio();if(on){on=0;auto.textContent='▶ Auto non-stop';ch[0].auto=ch[1].auto=false;mix();return}if(!songs.some(function(q){return q.file}))return note.textContent='Add songs or a folder first.';on=1;cur=0;fading=0;auto.textContent='■ Stop auto';XF.set(0);next(0)};
 setInterval(function(){if(!on)return;if(root.style.display==='none'){on=0;ch[0].auto=ch[1].auto=false;mix();auto.textContent='▶ Auto non-stop';return}var a=ch[cur].a,left=a.duration-a.currentTime;if(!fading&&(left<8||a.ended)){fading=Date.now();next(1-cur)}if(fading){var k=Math.min(1,(Date.now()-fading)/6000);XF.set(cur?1-k:k);if(k===1){ch[cur].a.pause();cur=1-cur;fading=0}}},100);
 function warn(){note.textContent='Could not save. Songs stay only until you reload.'}
 function store(mode){return db.transaction('songs',mode).objectStore('songs')}
 function draw(){list.textContent='';songs.forEach(function(s){var row=el('div','display:flex;flex-wrap:wrap;gap:5px;padding:8px 0;border-bottom:1px solid #123a66','',list);el('span','width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis','♪ '+s.name,row);
   if(s.yt)[0,1,2,3].forEach(function(d){el('button',B,'CH '+[1,3,2,4][d],row).onclick=function(){youtube(d,s.yt)}});else [0,1,2,3].forEach(function(c){var b=el('button',B,'CH '+[1,3,2,4][c],row);b.setAttribute('data-d',c);b.onclick=function(){ch[c].load(s.file);box.style.display='none'}});
   el('button',B+';border-color:#ff3b5c','Remove',row).onclick=function(){songs.splice(songs.indexOf(s),1);if(db&&s.id>0)store('readwrite').delete(s.id);draw()}})}
 add.onclick=function(){f.click()};
 f.onchange=dir.onchange=function(){var n=0,all=[].slice.call(this.files);this.value='';(function step(){var file=all.shift();if(!file){draw();note.textContent='Added '+n+(n===1?' song':' songs');return}if(/^audio|\.(mp3|wav|m4a|aac|ogg|flac)$/i.test(file.type||file.name)||/\.(mp3|wav|m4a|aac|ogg|flac)$/i.test(file.name)){save({name:file.name,file:file});n++}note.textContent='Adding '+n+'...';setTimeout(step,250)})()};
 if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();
 open.onclick=function(){box.style.display=box.style.display==='none'?'block':'none';draw()};
 azTidy(box,add,link,note,list,auto,dirb);
 try{var req=indexedDB.open('azdj',1);req.onupgradeneeded=function(){req.result.createObjectStore('songs',{keyPath:'id',autoIncrement:true})};
  req.onsuccess=function(){db=req.result;var all=store('readonly').getAll();all.onsuccess=function(){songs=all.result.concat(songs);draw()}};req.onerror=warn}catch(e){warn()}}
function fit(){rot=innerHeight>innerWidth&&matchMedia('(pointer:coarse)').matches;var w=rot?innerHeight:innerWidth,h=rot?innerWidth:innerHeight;svg.style.cssText='position:absolute;left:50%;top:50%;width:'+w+'px;height:'+h+'px;transform:translate(-50%,-50%)'+(rot?' rotate(90deg)':'');layer.style.cssText=svg.style.cssText+';pointer-events:none';svg.style.touchAction='none';var vb=svg.viewBox.baseVal;if(vb&&vb.height)layer.style.setProperty('--azw',Math.max(40,Math.min(60,(w-Math.min(w,h*vb.width/vb.height))/2-6))+'px');yt.forEach(function(y){if(y)place(y.box)})}
function skin(){artOk=true;hidden.forEach(function(e){e.setAttribute('opacity',0)});[].forEach.call(svg.querySelectorAll('image'),function(e){e.setAttribute('href',e.getAttribute('href'))});skinG.removeAttribute('display');lits.forEach(paint);lamps();uncover()}
var veil;function uncover(){if(veil){veil.remove();veil=null}}
function loadArt(){if(artOk||artBusy)return;artBusy=true;var i=new Image();i.onload=function(){artBusy=false;skin()};i.onerror=function(){artBusy=false;tries++;setTimeout(loadArt,Math.min(20000,3000*tries))};i.src=BG}
function azFull(){var D=document.documentElement;if(!matchMedia('(pointer:coarse)').matches||!(matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches)||document.fullscreenElement||!D.requestFullscreen)return;
  D.requestFullscreen({navigationUI:'hide'}).then(function(){if(screen.orientation&&screen.orientation.lock)return screen.orientation.lock('landscape')}).catch(function(){})}
document.addEventListener('click',function(){if(root&&root.style.display!=='none')azFull()});
addEventListener('online',function(){if(root&&!artOk)loadArt()});
function openMixer(){if(!root)build();azFull();root.style.display='block';if(!artOk&&!veil){veil=D.createElement('div');veil.style.cssText='position:absolute;inset:0;z-index:99;background:#02060d;color:#35d6ff;font:700 18px Arial;display:flex;align-items:center;justify-content:center';veil.textContent='Loading NAHI DJ…';(function(v){/* azdancer */
var d=document.createElement('div');d.style.cssText='display:block;margin:12px auto 0;width:140px;line-height:0';
d.innerHTML='<style>.azd-b{animation:azdb .5s ease-in-out infinite alternate}.azd-l{transform-origin:55px 52px;animation:azda .5s ease-in-out infinite alternate}.azd-r{transform-origin:85px 52px;animation:azda .5s ease-in-out infinite alternate-reverse}.azd-s{transform-origin:70px 100px;animation:azds 1s linear infinite}@keyframes azdb{to{transform:translateY(6px)}}@keyframes azda{from{transform:rotate(-25deg)}to{transform:rotate(25deg)}}@keyframes azds{to{transform:rotate(360deg)}}</style>'
+'<svg width="140" height="120" viewBox="0 0 140 120" fill="none" stroke="#35d6ff" stroke-width="5" stroke-linecap="round"><g class="azd-b"><circle cx="70" cy="30" r="13"/><path d="M53 30C53 6 87 6 87 30M53 27v9M87 27v9M70 44v30"/><path class="azd-l" d="M70 52H55L38 34"/><path class="azd-r" d="M70 52H85L102 34"/></g><rect x="30" y="82" width="80" height="34" rx="6" fill="#0b1420"/><g class="azd-s"><circle cx="70" cy="100" r="11" stroke="#ff3ea5" stroke-dasharray="20 8"/></g></svg>';
v.style.flexDirection='column';v.appendChild(d)})(veil);root.appendChild(veil);setTimeout(uncover,60000)}audio();fit();tries=0;loadArt()};
new MutationObserver(function(){var bar=D.querySelector('#am-root .azm-bar1');if(!bar||D.getElementById('azdj-open'))return;var b=D.createElement('button');b.type='button';b.id='azdj-open';b.textContent='🎛 NAHI DJ Mixer';b.style.cssText='display:block;width:100%;margin:10px 0 0;padding:12px;border-radius:14px;border:1.5px solid #18cfff;background:#061a36;color:#fff;font:800 15px Arial,sans-serif;cursor:pointer';b.onclick=window.azDjMixer;bar.after(b);if(!(navigator.connection&&navigator.connection.saveData))setTimeout(function(){new Image().src=BG},1500);}).observe(D.documentElement,{childList:true,subtree:true})

/* keyboard control (layout follows Mixxx, a common DJ program) */
var HP,selK,held={},helpBox;
function keys(){
  var press=function(e){if(e&&e.onpointerdown)e.onpointerdown()};
  function btnAt(x,y){var r=[].filter.call(svg.querySelectorAll('rect'),function(r){return r.onpointerdown&&Math.abs(+r.getAttribute('x')+r.getAttribute('width')/2-x)<2&&Math.abs(+r.getAttribute('y')+r.getAttribute('height')/2-y)<2})[0];return function(){press(r)}}
  function X(i,a){return i?1542-a:a}
  var deck=[0,1].map(function(i){return{sync:btnAt(i?1415:122,429),loop:btnAt(i?1434:106,614),half:btnAt((i?1434:106)-31,614),dbl:btnAt((i?1434:106)+31,614),phones:btnAt([672,813][i],597)}});
  var rec=btnAt(540,39),save=btnAt(610,39),beatBtn=btnAt(520,422);
  function list(i){var c=ch[i];return[['GAIN',c.gain],['HIGH',c.hi],['MID',c.mid],['LOW',c.low],['FILTER',c.filt],['VOLUME',c.vol],['PITCH',c.pitch],['TEMPO',c.fine]].map(function(a){return{n:'AB'[i]+' '+a[0],p:a[1],pitch:a[0]==='PITCH'||a[0]==='TEMPO'}})}
  var sets=[list(0),list(1),[{n:'MASTER',p:mst},{n:'HEADPHONE LEVEL',p:HP},{n:'FX LEVEL A',p:ch[0].lvl},{n:'FX LEVEL B',p:ch[1].lvl},{n:'CH 2 VOLUME',p:ch[2].vol},{n:'CH 4 VOLUME',p:ch[3].vol}]],at=[-1,-1,-1];
  function tell(){var v=selK.p.v;say(selK.n+'  '+(selK.pitch?(v>=.5?'+':'')+((v-.5)*(/TEMPO/.test(selK.n)?32:12)).toFixed(1)+(/TEMPO/.test(selK.n)?'%':' st'):Math.round(v*100)))}
  function pick(s,back){var L=sets[s].length;at[s]=at[s]<0?(back?L-1:0):(selK&&sets[s].indexOf(selK)>=0?(at[s]+(back?L-1:1))%L:at[s]);selK=sets[s][at[s]];tell()}
  function turn(dir,fine){if(!selK)return say('Pick a knob first: R, P or \u2019');var step=selK.pitch?(fine?.001:.005):(fine?.01:.05);selK.p.set(Math.round((selK.p.v+dir*step)*1000)/1000);tell()}
  function kill(i){var p=ch[i].low;if(p.v>0){p.was=p.v;p.set(0)}else p.set(p.was||.5)}
  function fxStep(i,d){pickFx(ch[i].fx+d)}
  function pad(i,j,e){var c=ch[i],r=c.pads[j];if(e.altKey){if(c.mode===3&&padChoose)padChoose((c.bank||0)*16+i*8+j);if(c.mode===0){c.cues[j]=undefined;say('Hot cue '+(j+1)+' cleared')}return}press(r);held[e.code]=function(){if(r.onpointerup)r.onpointerup()}}
  function help(){if(helpBox.style.display==='none')helpBox.style.display='block';else helpBox.style.display='none'}
  var map={},on=function(code,fn){map[code]=fn};
  [['KeyD','KeyF','KeyA','KeyS','Digit1','KeyQ','KeyW','KeyE','KeyT','KeyB','Digit2','Digit3','Digit5',['KeyZ','KeyX','KeyC','KeyV']],
   ['KeyL','Semicolon','KeyJ','KeyK','Digit6','KeyU','KeyI','KeyO','KeyY','KeyN','Digit7','Digit8','Digit0',['KeyM','Comma','Period','Slash']]].forEach(function(k,i){
    var c=ch[i],d=deck[i];
    on(k[0],c.play);on(k[1],c.cueBtn);
    on(k[2],function(e){if(e.shiftKey)press(c.rv);else if(c.a.src)c.a.currentTime-=5});
    on(k[3],function(){if(c.a.src)c.a.currentTime+=5});
    on(k[4],d.sync);on(k[5],d.loop);on(k[6],d.half);on(k[7],d.dbl);on(k[8],d.phones);on(k[9],function(){kill(i)});
    on(k[10],function(e){press(c.sc);held[e.code]=function(){c.sc.onpointerup()}});
    on(k[11],function(){press(c.vb);say('Vinyl '+(c.vinyl?'on':'off'))});
    on(k[12],function(){press(c.onBtn)});
    k[13].forEach(function(code,j){on(code,function(e){pad(i,j+(e.shiftKey?4:0),e)})})});
  function cross(d,e){if(!e.repeat||e.code.indexOf('Arrow')===0)XF.set(xf+d*(e.shiftKey?.01:.05))}
  on('KeyG',function(e){cross(-1,e)});on('KeyH',function(e){cross(1,e)});
  on('ArrowLeft',function(e){if(e.shiftKey)ch[0].file.click();else cross(-1,e)});
  on('ArrowRight',function(e){if(e.shiftKey)ch[1].file.click();else cross(1,e)});
  on('ArrowUp',function(e){turn(1,e.shiftKey)});on('ArrowDown',function(e){turn(-1,e.shiftKey)});
  on('KeyR',function(e){pick(0,e.shiftKey)});on('KeyP',function(e){pick(1,e.shiftKey)});on('Quote',function(e){pick(2,e.shiftKey)});
  on('Backspace',function(){if(selK){selK.p.set(selK.p.init);tell()}});
  on('BracketLeft',function(){fxStep(0,1)});on('BracketRight',function(){fxStep(1,1)});
  on('Digit4',beatBtn);
  on('Tab',function(){var order=[0,4,2,3],m=order[(order.indexOf(ch[0].mode)+1)%4];ch[0].setMode(m);ch[1].setMode(m);say('Pads: '+['HOT CUE','PAD FX','SLICER','SAMPLER','LOOP'][m])});
  on('Space',function(){D.getElementById('azlib-btn').click()});
  on('Minus',rec);on('Equal',save);
  on('Escape',help);
  function release(code){var f=held[code];if(f){delete held[code];f()}}
  function off(){return root.style.display==='none'||(gate&&gate.style.display!=='none')}
  addEventListener('keydown',function(e){
    /* keys after dropdown */if(e.target.tagName==='SELECT'&&!/^(Arrow|Enter|Space|Escape|Tab)/.test(e.code))e.target.blur();else if(/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;if(off()||e.metaKey||e.ctrlKey)return;
    var f=map[e.code];if(!f||e.defaultPrevented)return;e.preventDefault();
    if(e.repeat&&!/^(Arrow|Key[GH]$)/.test(e.code))return;
    audio();f(e)});
  addEventListener('keyup',function(e){if(e.code==='Space'&&!off())e.preventDefault();release(e.code)});
  addEventListener('blur',function(){Object.keys(held).forEach(release)});
  addEventListener('change',function(e){if(e.target.tagName==='SELECT')e.target.blur()},true);
  /* user manual */
  (function(){var m=el('button','','',layer);m.type='button';azSide(m,matchMedia('(pointer:fine)').matches?2:1,'M5 4h14v16H5zM9 8h6M9 12h6M9 16h4','Manual');
    var p=el('div','display:none;pointer-events:auto;touch-action:auto;z-index:6;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:520px;max-width:94%;max-height:88%;overflow:auto;box-sizing:border-box;padding:16px;background:#06122c;border:2px solid #1fc8ff;border-radius:12px;color:#dbefff;font:13px/1.45 Arial,sans-serif','',layer);
    var x=el('button','float:right;width:30px;height:30px;border-radius:7px;border:1px solid #2b6fae;background:#0c2547;color:#dbefff;cursor:pointer','\u2715',p);x.type='button';x.setAttribute('aria-label','Close manual');x.onclick=function(){p.style.display='none'};
    el('div','font:800 17px Arial;color:#ffd21f;margin-bottom:6px','User manual',p);
    [['Start',[['Add songs','Open Library, add songs, then load one on each deck'],['A / B, 1\u20134','Open a song file for that deck or channel']]],
     ['Decks',[['\u25b6\u275a\u275a','Play or pause'],['CUE','Playing: stop at the cue point. Paused: set it'],['SYNC','Match tempo and beat to the other deck'],['LOOP \u25c0 \u25b6','Loop on or off, shorter, longer'],['\u25c0\u25c0 \u25b6\u25b6','Skip 5 seconds'],['VINYL','Dragging the disc holds the song like a record'],['REVERSE','Play backwards'],['SCRATCH','Hold to scratch']]],
     ['Pads',[['HOT CUE','Tap to save or jump. Hold to clear'],['PAD FX','Hold a pad for an effect'],['SLICER','Hold to repeat one beat of the current 8'],['SAMPLER','Tap to play. Tap again to stop'],['LOOP (screen)','Pads set the loop length']]],
     ['Mixer',[['GAIN HIGH MID LOW','Loudness and tone (song files)'],['CUE 1\u20134','Send a channel to headphones'],['SPLIT / M.CUE','Split speakers and headphones / hear master'],['FADE','Smooth move to deck A or B'],['MIXER (screen)','Resets ALL knobs and sliders']]],
     ['Effects',[['Name buttons','Choose Echo, Reverb, Delay, Flanger or Filter'],['ON / LEVEL','Effect on or off, and strength'],['\u25c0 \u2605 \u25b6','Shorter beat, 1 beat, longer beat']]],
     ['Stems (song files)',[['VOCAL OFF','Removes the centre voice'],['BEAT OFF','Reduces drums'],['VOCAL ONLY','Keeps mainly the centre voice'],['BASS OFF','Removes bass']]],
     ['Top',[['REC / SAVE','REC to start, REC to stop, then SAVE'],['\u2699','Keyboard help'],['\u2715','Close the mixer']]]
    ].forEach(function(s){el('div','font:800 13px Arial;color:#35d6ff;margin:12px 0 4px',s[0],p);var t=el('table','width:100%;border-collapse:collapse','',p);
      s[1].forEach(function(r){var tr=el('tr','border-top:1px solid #16407a','',t);el('td','padding:4px 6px;width:36%;font-weight:700;color:#7fd0ff',r[0],tr);el('td','padding:4px 6px;color:#fff',r[1],tr)})});
    m.onclick=function(){p.style.display=p.style.display==='none'?'block':'none';m.blur()}})();
  if(!matchMedia('(pointer:fine)').matches)return;
  var b=el('button','pointer-events:auto;position:absolute;left:8px;bottom:8px;padding:8px 12px;border-radius:8px;border:1.5px solid #1fc8ff;background:#07306b;color:#fff;font:700 13px Arial;cursor:pointer','\u2328 Keys',layer);b.type='button';b.onclick=function(){help();b.blur()};azSide(b,1,'M3 6h18v12H3zM7 10h.01M11 10h.01M15 10h.01M8 14h8','Shortcuts');
  helpBox=el('div','display:none;pointer-events:auto;z-index:5;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:520px;max-width:94%;max-height:90%;overflow:auto;box-sizing:border-box;padding:16px;background:#06122c;border:2px solid #1fc8ff;border-radius:12px;color:#fff;font:13px Arial','',layer);
  var cx=el('button','float:right;margin:0;padding:0;position:sticky;top:0;width:30px;height:30px;border-radius:7px;border:1px solid #2b6fae;background:#0c2547;color:#dbefff;font:700 14px Arial;cursor:pointer','\u2715',helpBox);cx.type='button';cx.setAttribute('aria-label','Close shortcuts');cx.onclick=function(){helpBox.style.display='none'};
  el('div','font:800 17px Arial;color:#ffd21f;margin-bottom:8px','Keyboard (Esc closes)',helpBox);
  var tb=el('table','width:100%;border-collapse:collapse','',helpBox);
  [['Control','Deck A','Deck B'],['Play / pause','D','L'],['Cue','F',';'],['Back / forward 5 s','A / S','J / K'],['Reverse','Shift+A','Shift+J'],['Sync','1','6'],['Loop / half / double','Q W E','U I O'],['Top pads 1\u20134','Z X C V','M , . /'],['Bottom pads 5\u20138','Shift + Z X C V','Shift + M , . /'],['Clear hot cue','Option+pad','Option+pad'],['Headphone cue','T','Y'],['Bass kill','B','N'],['Scratch (hold)','2','7'],['Vinyl on / off','3','8'],['Effect on / off','5','0'],['Next effect','[',']'],['Choose a knob','R','P'],['Load song','Shift+\u2190','Shift+\u2192'],
   ['Crossfader','G H or \u2190 \u2192'],['Turn chosen knob','\u2191 \u2193 (Shift: fine)'],['Reset chosen knob','Delete'],['Master, headphones, FX level, CH 2/4','\u2019 then \u2191 \u2193'],['Back to 1 beat','4'],['Pad mode','Tab'],['Library','Space'],['Record / save','- / ='],['Sampler on','Click SAMPLER (or Tab)'],['Next sample bank','Click SAMPLER again'],['Play sample','Z X C V (+Shift)','M , . / (+Shift)'],['Load your own sample','Option+pad, right-click, or Samples button']].forEach(function(row,n){var tr=el('tr','border-top:1px solid #16407a','',tb);row.forEach(function(t,j){var td=el('td','padding:3px 6px;'+(n&&j?'font-weight:700;color:#7fd0ff':'')+(n?'':'font-weight:700;color:#ffd21f'),t,tr);if(row.length===2&&j)td.colSpan=2})});
}
/* 2-day trial, then 5,000 birr by Telebirr with admin approval */
var gate,gsb,LK='az_dj_lic',DK='az_dj_device';
function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
function put(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function device(){var d=get(DK);if(!d){var a=new Uint8Array(16);crypto.getRandomValues(a);d=[].map.call(a,function(b){return('0'+b.toString(16)).slice(-2)}).join('');put(DK,d)}return d}
/* guest access: 48 hours from the first visit on this browser */
function guest(){var t=+get('az_dj_guest');if(!t){t=Date.now();put('az_dj_guest',t)}return Date.now()-t<1728e5&&Date.now()>t-36e5}
function djStatus(sb){return sb.rpc('dj_is_admin').then(function(a){if(a.data===true)return{data:{state:'paid',seconds_left:2592000}};return sb.rpc('dj_status',{p_device:device()})})}
function cached(){try{var c=JSON.parse(get(LK));if(c&&Date.now()<c.until&&Date.now()>c.seen-36e5){c.seen=Math.max(c.seen,Date.now());put(LK,JSON.stringify(c));return true}}catch(e){}return guest()}
function client(){return new Promise(function(ok,no){
  function make(){gsb=gsb||window.azSupabase||window.supabase.createClient('https://rnqizccrzbolsynfsxbu.supabase.co','sb_publishable_1pbzO1FOGTjIjjE-yF7d1A__OFPESB2');ok(gsb)}
  if(gsb||window.azSupabase||(window.supabase&&window.supabase.createClient))return make();
  var s=D.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';s.onload=make;s.onerror=function(){s.remove();no()};D.head.appendChild(s)})}
function lock(){if(root){root.style.display='none';stopYT();if(mr&&mr.state==='recording')mr.stop();ch.forEach(function(c){if(c.a)c.a.pause();c.auto=false});if(ac)ac.suspend()}}
function gel(t,text,css){var e=D.createElement(t);if(text)e.textContent=text;if(css)e.style.cssText=css;gate.firstChild.appendChild(e);return e}
var BS='display:block;width:100%;box-sizing:border-box;margin:8px 0 0;padding:12px;border-radius:14px;border:1.5px solid #18cfff;background:#07306b;color:#fff;font:800 15px Arial,sans-serif;cursor:pointer;text-align:center;text-decoration:none';
function button(t,fn){var b=gel('button',t,BS);b.type='button';b.onclick=fn;return b}
function input(type,hint){var i=gel('input','',BS+';background:#fff;color:#000;font:16px Arial,sans-serif;cursor:text');i.type=type;i.placeholder=hint;[["color","#061436"],["-webkit-text-fill-color","#061436"],["caret-color","#061436"],["background","#fff"]].forEach(function(p){i.style.setProperty(p[0],p[1],"important")});return i}
function screen(title,text){
  if(!gate){gate=D.createElement('div');gate.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#02060d;overflow:auto;padding:24px 14px;box-sizing:border-box';gate.appendChild(D.createElement('div')).style.cssText='max-width:380px;margin:0 auto;padding:18px;border-radius:18px;border:1.5px solid #18cfff;background:#061a36;color:#fff;font:15px Arial,sans-serif;text-align:center';D.body.appendChild(gate);
    ['keydown','keyup'].forEach(function(n){gate.addEventListener(n,function(e){e.stopPropagation()})})}
  gate.style.display='block';gate.firstChild.textContent='';gel('h2',title,'margin:0 0 8px;color:#ffd21f');if(text)gel('p',text,'margin:6px 0;line-height:1.5')}
function hide(){if(gate)gate.style.display='none'}
function closeBtn(){button('Close',hide)}
function offline(){lock();screen('No connection','Connect to the internet to check your mixer access.');button('Try again',function(){check(true)});closeBtn()}
function signIn(msg){lock();screen('Sign in to NAHI DJ',msg||'Use your Azmari account. Your free 2-day trial starts after you sign in.');
  var m=input('email','Email'),p=input('password','Password'),note;
  button('Sign in',function(){note.textContent='Signing in...';client().then(function(sb){return sb.auth.signInWithPassword({email:m.value.trim(),password:p.value})}).then(function(r){if(r.error)note.textContent=r.error.message;else check(true)}).catch(function(){note.textContent='No connection. Try again.'})});
  note=gel('p','','color:#ffb3b3;margin:8px 0 0');
  if(/\/mixer\//.test(location.pathname)){var a=gel('a','New, or use Google? Sign in on Azmari first',BS);a.href='../'}
  button('I have signed in',function(){check(true)});closeBtn()}
function payScreen(state,d){if(!d)lock();var again=function(){d?download():check(true)};
  if(state==='pending'){screen('Waiting for approval','We received your transaction number. This screen updates when the admin approves it.');var c=gel('a','Call admin for fast approval: +251 911 898 184',BS+';background:#0b7a3b;border-color:#3dff5a');c.href='tel:+251911898184';button('Check again',again);button('Enter the number again',function(){put('az_dj_sent','');payScreen(d?'trial':'expired',d)});closeBtn();watch(d,again);return}
  if(state==='other_device'){screen('Used on another device','This account is unlocked on a different phone or computer. To move it, call +251 911 898 184.');button('Check again',function(){check(true)});closeBtn();return}
  screen(d&&state==='trial'?'Pay to download':'Your free trial has ended',state==='rejected'?'Your last transaction number was not accepted. Check it and send again.':'Unlock the mixer for 5,000 birr (one time).');
  gel('p','1. Pay 5,000 birr by Telebirr to');gel('div','0911898184','font:800 26px Arial,sans-serif;color:#ffd21f;user-select:all');gel('p','2. Enter the transaction number');
  var t=input('text','Transaction number'),note;
  button('Send for approval',function(){note.textContent='Sending...';client().then(function(sb){return sb.rpc('dj_pay',{p_device:device(),p_ref:t.value})}).then(function(r){
    if(!r.error&&(r.data==='ok'||r.data==='waiting'))return put('az_dj_sent','1'),payScreen('pending',d);
    note.textContent=r.error?'Could not send. Try again.':r.data==='used'?'That transaction number was already used.':r.data==='many'?'Too many tries today. Try again tomorrow.':'Check the number: 8 to 20 letters and digits.'}).catch(function(){note.textContent='No connection. Try again.'})});
  note=gel('p','','color:#ffb3b3;margin:8px 0 0');closeBtn()}
var wantDl=/[?&]install=1/.test(location.search);
function allowInstall(yes){
  put('az_dj_paid',yes?'1':'');
  if(!/\/mixer\//.test(location.pathname))return;
  var l=D.querySelector('link[rel=manifest]');
  if(yes&&!l){l=D.createElement('link');l.rel='manifest';l.href='manifest.webmanifest';D.head.appendChild(l)}
  if(!yes&&l)l.remove()}
allowInstall(get('az_dj_paid')==='1');
addEventListener('appinstalled',function(){if(/\/mixer\//.test(location.pathname))client().then(function(sb){return sb.rpc('dj_record_download')}).then(doneCheck).catch(function(){})});
function opened(){if(wantDl){wantDl=false;download()}}
function doneCheck(){client().then(function(sb){return sb.rpc('dj_downloaded')}).then(function(r){if(!r.error)put('az_dj_done',r.data===true?'1':'')}).catch(function(){})}
function download(){screen('Download mixer','Checking your payment...');closeBtn();
  client().then(function(sb){return sb.auth.getSession().then(function(s){
    var u=s.data.session&&s.data.session.user;
    if(!u||u.is_anonymous)return signIn('Sign in first, then press Download again.');
    return djStatus(sb).then(function(r){
      if(r.error)throw r.error;
      allowInstall(r.data.state==='paid');
      if(r.data.state!=='paid')return payScreen(r.data.state==='trial'&&get('az_dj_sent')?'pending':r.data.state,true);
      put('az_dj_sent','');
      return sb.rpc('dj_downloaded').then(function(x){if(x.data===true){screen('Already downloaded','Your one download is used. To reset it, call +251 911 898 184.');return closeBtn()}
      screen('Payment confirmed','Your mixer is ready to install.');
      if(/\/mixer\//.test(location.pathname))button('Install now',function(){hide();window.azInstall()});
      else{var a=gel('a','Continue to install',BS);a.href=(window.Capacitor&&Capacitor.isNativePlatform())?'https://nahom1927.github.io/Azmari-Bet/mixer/?install=1':'mixer/?install=1'}
      closeBtn()})})})}).catch(function(){screen('No connection','Connect to the internet and try again.');closeBtn()})}
var watcher;
function watch(d,again){clearTimeout(watcher);watcher=setTimeout(function(){
  if(!gate||gate.style.display==='none'||gate.textContent.indexOf('Waiting for approval')<0)return;
  client().then(function(sb){return sb.rpc('dj_status',{p_device:device()})}).then(function(r){
    var st=r.data&&r.data.state;
    if(st==='paid')again();else if(st==='rejected')payScreen(st,d);else watch(d,again)}).catch(function(){watch(d,again)})},15000)}
/* show=true: open the mixer if allowed. show=false: quiet re-check that only locks. */
function check(show){
  if(show&&!cached())screen('NAHI DJ','Checking your access...');
  return client().then(function(sb){return sb.auth.getSession().then(function(s){
    var u=s.data.session&&s.data.session.user;
    if(!u||u.is_anonymous){put(LK,'');allowInstall(false);if(guest()){if(show){hide();openMixer();opened()}return}return signIn()}
    return djStatus(sb).then(function(r){
      if(r.error)throw r.error;
      var d=r.data;
      allowInstall(d.state==='paid');
      if(d.state==='paid'||d.state==='trial'){put(LK,JSON.stringify({until:Date.now()+d.seconds_left*1000,seen:Date.now()}));if(show){hide();openMixer();opened()}}
      else{put(LK,'');payScreen(d.state)}})})}).catch(function(e){console.error(e);if(!cached()){offline()}})}
window.azDjMixer=function(){if(cached()){hide();openMixer();opened();check(false)}else check(true)};
setInterval(function(){if(root&&root.style.display!=='none'&&!cached()){lock();check(true)}},30000);
})();
