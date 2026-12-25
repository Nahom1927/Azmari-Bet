/* NAHI DJ Mixer Pro: controller artwork with live controls on top */
(function(){'use strict';
var D=document,W=1672,H=941,root,stage,ac,bus,M={},decks=[],xf=.5,rot=false,sc=1,beat=.25,rep=false;
var clamp=function(n,a,b){return Math.max(a,Math.min(b,n))};
function el(x,y,w,h,css,text){var e=D.createElement('div');e.style.cssText='position:absolute;left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;cursor:pointer;border-radius:8px;box-sizing:border-box;'+(css||'');if(text)e.textContent=text;stage.appendChild(e);return e}
var box='background:#06142e;color:#fff;font:700 18px Arial;text-align:center;';
function lit(e,on){e.style.boxShadow=on?'0 0 16px 5px #18cfff':''}
function pt(e){return rot?[e.clientY/sc-(innerHeight/sc-W)/2,(innerWidth-e.clientX)/sc-(innerWidth/sc-H)/2]:[(e.clientX-(innerWidth-W*sc)/2)/sc,(e.clientY-(innerHeight-H*sc)/2)/sc]}
function drag(e,fn,up){var last;e.onpointerdown=function(v){e.setPointerCapture(v.pointerId);last=pt(v);fn(last,[0,0],true);e.onpointermove=function(m){var p=pt(m);fn(p,[p[0]-last[0],p[1]-last[1]]);last=p};e.onpointerup=e.onpointercancel=function(){e.onpointermove=null;if(up)up()}}}
function knob(x,y,val,fn,label){var k=el(x-30,y-30,60,60,'border-radius:50%'),mark=D.createElement('div'),t=label?el(label[0]-34,label[1]-13,68,26,box):null;mark.style.cssText='position:absolute;left:28px;top:3px;width:4px;height:18px;background:#18cfff;transform-origin:2px 27px';k.appendChild(mark);
 k.set=function(n){val=clamp(n,0,1);mark.style.transform='rotate('+(val*270-135)+'deg)';if(t)t.textContent=Math.round(val*100)+'%';fn(val)};drag(k,function(p,d){if(d[1])k.set(val-d[1]/150)});k.init=val;k.set(val);return k}
function G(v){var g=ac.createGain();g.gain.value=v;return g}
function curve(a){var c=new Float32Array(1024),i,x;for(i=0;i<1024;i++){x=i/511.5-1;c[i]=a?(1+a)*x/(1+a*Math.abs(x)):x}return c}
function impulse(){var b=ac.createBuffer(2,ac.sampleRate*2,ac.sampleRate),c,i,d;for(c=0;c<2;c++)for(d=b.getChannelData(c),i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);return b}
function osc(f,depth,to,type){var o=ac.createOscillator(),g=G(depth);o.type=type||'sine';o.frequency.value=f;o.connect(g);g.connect(to);o.start();return g}
/* one effects unit: filter, distortion, then parallel flanger, phaser, delay and reverb */
function unit(out){var u={in:G(1),f:ac.createBiquadFilter(),ws:ac.createWaveShaper(),sum:G(1)};u.f.type='lowpass';u.f.frequency.value=20000;u.in.connect(u.f);u.f.connect(u.ws);u.ws.connect(u.sum);
 var fl=ac.createDelay(.05);fl.delayTime.value=.004;osc(.3,.003,fl.delayTime);u.fl=G(0);u.ws.connect(fl);fl.connect(u.fl);u.fl.connect(u.sum);
 var n=u.ws,i,a,l=osc(.5,600,G(1));l.disconnect();for(i=0;i<4;i++){a=ac.createBiquadFilter();a.type='allpass';a.frequency.value=900;l.connect(a.frequency);n.connect(a);n=a}u.ph=G(0);n.connect(u.ph);u.ph.connect(u.sum);
 u.dl=ac.createDelay(2);u.fb=G(.45);u.echo=G(0);u.ws.connect(u.echo);u.echo.connect(u.dl);u.dl.connect(u.fb);u.fb.connect(u.dl);u.dl.connect(u.sum);
 var cv=ac.createConvolver();cv.buffer=impulse();u.rv=G(0);u.ws.connect(u.rv);u.rv.connect(cv);cv.connect(u.sum);u.sum.connect(out);return u}
function audio(){if(ac)return ac.resume();ac=new(window.AudioContext||window.webkitAudioContext)();bus=G(1);var bass=ac.createBiquadFilter();bass.type='lowshelf';bass.frequency.value=90;M=unit(bass);M.bass=bass;bus.connect(M.in);M.eq=[['lowshelf',200],['peaking',1000],['highshelf',3500]].map(function(e){var f=ac.createBiquadFilter();f.type=e[0];f.frequency.value=e[1];return f});bass.connect(M.eq[0]);M.eq[0].connect(M.eq[1]);M.eq[1].connect(M.eq[2]);M.out=G(.8);M.mute=G(1);M.eq[2].connect(M.out);M.out.connect(M.lim);M.lim=ac.createDynamicsCompressor();M.lim.threshold.value=-2;M.lim.knee.value=0;M.lim.ratio.value=20;M.lim.attack.value=.003;M.lim.release.value=.15;M.rec=ac.createMediaStreamDestination();M.lim.connect(M.mute);M.lim.connect(M.rec);M.mute.connect(ac.destination);
 decks.forEach(function(k){k.u=unit(k.g=G(1));ac.createMediaElementSource(k.a).connect(k.u.in);k.an=ac.createAnalyser();k.an.fftSize=256;k.g.connect(k.an);k.g.connect(bus)});all()}
var knobs=[];
function all(){if(!ac)return;knobs.forEach(function(k){k.set(k.value())});mix()}
function mix(){decks.forEach(function(k,i){if(k.g)k.g.gain.value=k.vol*Math.cos((i?1-xf:xf)*Math.PI/2)})}
function reg(x,y,v,fn,label){var cur=v,k=knob(x,y,v,function(n){cur=n;if(ac)fn(n)},label);k.value=function(){return cur};knobs.push(k);return k}
function bpm(k,b){var d=b.getChannelData(0),s=Math.floor(b.sampleRate/100),e=[],i,j,v,o,L,best=0,lag=50;for(i=0;i+s<d.length;i+=s){for(v=0,j=0;j<s;j+=4)v+=Math.abs(d[i+j]);e.push(v)}o=e.map(function(x,n){return Math.max(0,x-(e[n-1]||0))});for(L=33;L<=85;L++){for(v=0,i=L;i<o.length;i++)v+=o[i]*o[i-L];if(v>best){best=v;lag=L}}k.bpm=6000/lag}
function beatLen(k){return 60/(k.bpm||120)*4*beat}
var mode=0,KH=box+'overflow:hidden;white-space:nowrap;';
function btn(x,y,w,h,fn){var b=el(x,y,w,h);b.onclick=function(){audio();fn(b)};return b}
function fader(x,y,len,vert,val,fn){var w=vert?44:len+36,h=vert?len+36:44,a=el(vert?x-22:x-18,vert?y-18:y-22,w,h,'background:#04122b;touch-action:none'),t=D.createElement('div'),c=D.createElement('div');
 t.style.cssText='position:absolute;background:#1ab8ff;border-radius:3px;'+(vert?'left:19px;top:18px;width:6px;height:'+len+'px':'left:18px;top:19px;height:6px;width:'+len+'px');
 c.style.cssText='position:absolute;background:linear-gradient(#eef8ff,#4a6a8f);border:2px solid #18cfff;border-radius:6px;box-shadow:0 0 10px #18cfff;'+(vert?'left:4px;width:36px;height:24px':'top:4px;height:36px;width:24px');a.appendChild(t);a.appendChild(c);
 a.set=function(n){val=clamp(n,0,1);if(vert)c.style.top=(6+(1-val)*len)+'px';else c.style.left=(6+val*len)+'px';fn(val)};drag(a,function(p){audio();a.set(vert?(y+len-p[1])/len:(p[0]-x)/len)});a.set(val);return a}
function time(t){t=Math.floor(t||0);return ('0'+Math.floor(t/60)).slice(-2)+':'+('0'+t%60).slice(-2)}
function hit(n){var o=ac.createOscillator(),g=G(.6),t=ac.currentTime;o.type=['sine','triangle','square','sawtooth','sine','triangle'][n%6];o.frequency.setValueAtTime([150,220,330,440,660,880][n%6],t);o.frequency.exponentialRampToValueAtTime(40,t+.25);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g);g.connect(bus);o.start(t);o.stop(t+.3)}
function rate(k){k.a.playbackRate=k.a.defaultPlaybackRate=clamp(k.sync*(1+k.pitch/100)*(1+k.tempo/100),.5,2);k.a.preservesPitch=!k.pitch}
function deck(i){var k={a:new Audio(),vol:1,bpm:0,cues:[],cue:0,sync:1,pitch:0,tempo:0,type:i?'Echo':'Filter',on:false,p:i?[.5,.6,.7]:[.7,.6,1]};decks[i]=k;
 var file=D.createElement('input');file.type='file';file.accept='audio/*';file.hidden=true;root.appendChild(file);
 var x=i?1206:100;k.title=el(x-4,147,270,44,KH+'text-align:left;line-height:22px;white-space:pre','Load track '+'AB'[i]+'\nTap here');k.time=el(i?1466:376,147,168,44,KH+'text-align:right;line-height:22px;white-space:pre','00:00 / 00:00');
 k.title.onclick=function(){file.click()};
 file.onchange=function(){k.load(file.files[0]);file.value=''};k.load=function(f){if(!f)return;audio();k.a.src=URL.createObjectURL(f);k.cues=[];k.cue=0;k.bpm=0;k.sync=1;k.loop=null;k.peaks=null;rate(k);k.title.textContent=f.name+'\nArtist: Unknown';
  f.arrayBuffer().then(function(b){ac.decodeAudioData(b,function(q){bpm(k,q);var d=q.getChannelData(0),n=Math.floor(d.length/300),j,m,t;k.peaks=[];for(j=0;j<300;j++){for(m=0,t=j*n;t<(j+1)*n;t+=20)m=Math.max(m,Math.abs(d[t]));k.peaks.push(m)}})})};
 var bar=el(x,192,i?426:434,18,'background:#04122b');k.fill=D.createElement('div');k.fill.style.cssText='height:6px;margin-top:6px;width:0;background:#1ab8ff';bar.appendChild(k.fill);
 drag(bar,function(p){if(k.a.duration)k.a.currentTime=clamp((p[0]-x)/430,0,1)*k.a.duration});
 var c=D.createElement('canvas');c.width=640;c.height=56;c.style.cssText='position:absolute;left:'+(i?990:185)+'px;top:80px;width:500px;height:56px;background:#030b20';stage.appendChild(c);k.wave=c.getContext('2d');
 k.play=play;k.cueBtn=function(){if(!k.a.paused){k.a.pause();k.a.currentTime=k.cue}else k.cue=k.a.currentTime};
 function play(){if(!k.a.src)return file.click();if(k.a.paused)k.a.play();else k.a.pause()}
 btn(i?1562:26,252,84,48,function(){if(!k.a.paused){k.a.pause();k.a.currentTime=k.cue}else k.cue=k.a.currentTime});
 btn(i?1574:18,318,82,50,play);btn(i?1578:14,385,80,46,function(){k.a.pause();k.a.currentTime=0});
 btn(i?1576:12,447,82,50,function(b){var o=decks[1-i];if(k.sync!==1)k.sync=1;else if(k.bpm&&o.bpm){var r=o.bpm*o.a.playbackRate/k.bpm;while(r>1.4)r/=2;while(r<.7)r*=2;k.sync=r}lit(b,k.sync!==1);rate(k)});
 var was=false,ang=0,cx=i?1354:322,disc=el(cx-64,281,128,128,'border-radius:50%;pointer-events:none;background:url(az-djpro2.webp) -'+(cx-64)+'px -281px'),turn=function(){disc.style.transform='scaleY(.72) rotate('+ang+'deg) scaleY(1.39)'};k.spin=function(){ang+=3*k.a.playbackRate;turn()};
 drag(el(cx-205,235,410,260,'border-radius:50%;touch-action:none'),function(p,d,first){if(first){was=!k.a.paused;k.a.pause();return}if(k.a.duration){ang+=d[0];turn();k.a.currentTime=clamp(k.a.currentTime+d[0]/150,0,k.a.duration);k.a.play()}},function(){if(was)k.a.play();else k.a.pause()});
 var m=el(i?1054:587,275,38,152,'pointer-events:none');k.meter=D.createElement('div');k.meter.style.cssText='width:100%;height:100%;background:rgba(0,5,20,.82)';m.appendChild(k.meter);
 fader(i?970:703,458,68,true,1,function(v){k.vol=v;if(ac)mix()});
 /* six pads per deck */
 [0,1,2,3,4,5].forEach(function(n){var col=(i?3:0)+n%3,pad=el([650,710,772,836,898,962][col],n<3?353:390,54,34),t=0;
  pad.onpointerdown=function(){audio();t=Date.now();if(mode===3){hit(n);return}};
  pad.onpointerup=function(){var b=60/(k.bpm||120);if(mode===3||!k.a.src)return;
   if(mode===0){if(Date.now()-t>600){k.cues[n]=undefined;lit(pad)}else if(k.cues[n]===undefined){k.cues[n]=k.a.currentTime;lit(pad,1)}else k.a.currentTime=k.cues[n]}
   else if(mode===1){var on=!(k.loop&&k.loop.b===pad);if(k.loop)lit(k.loop.b);k.loop=on?{b:pad,at:k.a.currentTime,len:b*[.25,.5,1,2,4,8][n]}:null;lit(pad,on)}
   else k.a.currentTime+=b*[-4,-2,-1,1,2,4][n]}});
 function fx(){if(!ac)return;var u=k.u,a=k.p[0],b=k.p[1],m=k.on?k.p[2]:0,t=k.type,f=k.on&&t==='Filter';u.f.frequency.value=f?100*Math.pow(200,a):20000;u.f.Q.value=f?b*15*m:0;u.echo.gain.value=t==='Echo'?m:0;u.dl.delayTime.value=clamp(beatLen(k)*(.25+a*1.5),.02,2);u.fb.gain.value=b*.85;u.rv.gain.value=t==='Reverb'?m*a*2:0;u.fl.gain.value=t==='Flanger'?m:0;u.ph.gain.value=t==='Phaser'?m:0;u.ws.curve=curve(t==='Distortion'?a*40*m:0)}
 var sel=D.createElement('select');sel.style.cssText='position:absolute;left:'+(i?1212:22)+'px;top:618px;width:135px;height:36px;'+box;['Filter','Echo','Reverb','Flanger','Phaser','Distortion'].forEach(function(n){sel.add(new Option(n))});sel.value=k.type;sel.onchange=function(){k.type=sel.value;fx()};stage.appendChild(sel);
 var on=btn(i?1214:24,668,100,50,function(){k.on=!k.on;lit(on,k.on);fx()});
 (i?[1401,1499,1599]:[212,310,410]).forEach(function(px,n){reg(px,638,k.p[n],function(v){k.p[n]=v;fx()},[px,713])})}
function build(){root=D.createElement('div');root.style.cssText='position:fixed;inset:0;z-index:2147483000;background:#000;overflow:hidden;direction:ltr;touch-action:none;user-select:none;-webkit-user-select:none';root.setAttribute('translate','no');stage=D.createElement('div');stage.style.cssText='position:absolute;width:'+W+'px;height:'+H+'px;transform-origin:0 0;background:url(az-djpro2.webp)';root.appendChild(stage);D.body.appendChild(root);deck(0);deck(1);
 ['bass','mid','treble'].forEach(function(n,i){reg(738+i*97,283,.5,function(v){M.eq[i].gain.value=(v-.5)*24})});
 [653,746,838,932].forEach(function(x,n){var t=btn(x,320,82,24,function(){mode=n;tabs.forEach(function(e,j){lit(e,j===n)})});tabs.push(t)});lit(tabs[0],1);
 var bxf=fader(960,815,250,false,.5,function(v){xf=v;if(ac)mix()});fader(812,520,46,false,.5,function(v){if(ac||v!==.5)bxf.set(v)});
 reg(557,664,0,function(v){M.fl.gain.value=v},[557,710]);reg(668,664,0,function(v){M.ph.gain.value=v},[668,710]);
 reg(781,664,0,function(v){M.echo.gain.value=v;M.dl.delayTime.value=clamp(beatLen(decks[0]),.02,2)},[781,710]);
 reg(892,664,0,function(v){M.rv.gain.value=v},[892,710]);reg(1111,664,0,function(v){M.ws.curve=curve(v*40)},[1111,710]);
 reg(1606,810,.8,function(v){M.out.gain.value=v});
 var muted=false;btn(1364,794,46,44,function(b){muted=!muted;lit(b,muted);M.mute.gain.value=muted?0:1});
 btn(963,649,76,37,function(){decks.forEach(function(k){if(k.a.paused)return;var t=Date.now(),r0=k.a.playbackRate,id=setInterval(function(){var r=r0*(1-(Date.now()-t)/1500);if(r<.1){clearInterval(id);k.a.pause();rate(k)}else k.a.playbackRate=r},30)})});
 var bs=[578,642,708,773].map(function(x,n){return btn(x,791,48,50,function(){beat=[.5,.25,.125,.0625][n];bs.forEach(function(e,j){lit(e,j===n)});all()})});
 /* pitch and tempo move both decks */
 [['pitch',0],['tempo',281]].forEach(function(q){var o=q[1],val=el(98+o,784,108,30,box+'line-height:30px'),f=fader(56+o,838,184,false,.5,function(v){var n=Math.round((v-.5)*32*2)/2;val.textContent=(n>0?'+':'')+n+'%';decks.forEach(function(k){k[q[0]]=n;rate(k)})}),v=.5;
  function step(d){v=clamp(decks[0][q[0]]+d,-16,16)/32+.5;f.set(v)}btn(38+o,783,44,32,function(){step(-.5)});btn(214+o,783,44,32,function(){step(.5)})});
 var mr,parts,t0,rb=el(1512,4,96,40,box+'line-height:40px','● REC'),out=el(1330,100,260,32,box+'line-height:32px;display:none');
 rb.onclick=function(){audio();if(mr&&mr.state==='recording')return mr.stop();if(!window.MediaRecorder){rb.textContent='No REC';return}
  parts=[];mr=new MediaRecorder(M.rec.stream,{audioBitsPerSecond:256000});mr.ondataavailable=function(e){parts.push(e.data)};
  mr.onstop=function(){clearInterval(t0);rb.textContent='● REC';rb.style.background='#06142e';out.style.display='block';out.textContent='Preparing WAV…';new Blob(parts).arrayBuffer().then(function(b){ac.decodeAudioData(b,function(q){var url=URL.createObjectURL(wav(q));out.textContent='⬇ Save mix (WAV)';out.onclick=function(){var a=D.createElement('a');a.href=url;a.download='nahi-mix.wav';a.click()}})})};
  mr.start();out.style.display='none';rb.style.background='#c4122f';var st=Date.now();t0=setInterval(function(){rb.textContent='■ '+time((Date.now()-st)/1000)},500)};
 root.addEventListener('dragover',function(e){e.preventDefault()});root.addEventListener('drop',function(e){e.preventDefault();audio();decks[pt(e)[0]<W/2?0:1].load(e.dataTransfer.files[0])});
 /* keys: Q play A, W cue A, P play B, O cue B, arrows crossfade */
 addEventListener('keydown',function(e){if(root.style.display==='none'||e.repeat||e.ctrlKey||e.metaKey||e.target.tagName==='SELECT')return;var c=e.code,a=decks[0],b=decks[1];
  if(c==='KeyQ'){audio();a.play()}else if(c==='KeyP'){audio();b.play()}else if(c==='KeyW')a.cueBtn();else if(c==='KeyO')b.cueBtn();else if(c==='ArrowLeft'||c==='ArrowRight'){e.preventDefault();bxf.set(xf+(c==='ArrowLeft'?-.05:.05))}});
 el(1618,4,48,40,box+'line-height:40px','✕').onclick=function(){root.style.display='none';if(mr&&mr.state==='recording')mr.stop();decks.forEach(function(k){k.a.pause()})};
 setInterval(function(){decks.forEach(function(k){var a=k.a,part=a.duration?a.currentTime/a.duration:0,level=0;
  if(k.loop&&a.currentTime>=k.loop.at+k.loop.len)a.currentTime=k.loop.at;
  k.time.textContent=time(a.currentTime)+' / '+time(a.duration)+'\n'+(k.bpm?Math.round(k.bpm*a.playbackRate):'--')+' BPM';k.fill.style.width=part*100+'%';
  if(!a.paused){k.spin();if(k.an){var d=new Uint8Array(k.an.frequencyBinCount);k.an.getByteFrequencyData(d);level=d.reduce(function(s,v){return s+v},0)/d.length/140}}
  k.meter.style.height=(1-clamp(level,0,1))*100+'%';var g=k.wave;g.clearRect(0,0,640,56);(k.peaks||[]).forEach(function(p,j){g.fillStyle=j/300<part?'#d05cff':'#1ab8ff';g.fillRect(j*640/300,28-p*27,1.6,p*54+1)})})},33);addEventListener('resize',fit)}
var tabs=[];
function wav(q){var n=q.length,c=q.numberOfChannels,v=new DataView(new ArrayBuffer(44+n*c*2)),o=0,i,j,d=[];
 function str(t){for(var x=0;x<t.length;x++)v.setUint8(o++,t.charCodeAt(x))}function u32(x){v.setUint32(o,x,true);o+=4}function u16(x){v.setUint16(o,x,true);o+=2}
 str('RIFF');u32(36+n*c*2);str('WAVEfmt ');u32(16);u16(1);u16(c);u32(q.sampleRate);u32(q.sampleRate*c*2);u16(c*2);u16(16);str('data');u32(n*c*2);
 for(j=0;j<c;j++)d.push(q.getChannelData(j));for(i=0;i<n;i++)for(j=0;j<c;j++){v.setInt16(o,clamp(d[j][i],-1,1)*32767,true);o+=2}return new Blob([v],{type:'audio/wav'})}
function fit(){rot=innerHeight>innerWidth&&matchMedia('(pointer:coarse)').matches;var w=rot?innerHeight:innerWidth,h=rot?innerWidth:innerHeight;sc=Math.min(w/W,h/H);var x=(w-W*sc)/2,y=(h-H*sc)/2;stage.style.transform=rot?'translate('+(innerWidth-y)+'px,'+x+'px) rotate(90deg) scale('+sc+')':'translate('+x+'px,'+y+'px) scale('+sc+')'}
window.azDjMixer=function(){if(!root)build();root.style.display='block';fit()};
new MutationObserver(function(){var bar=D.querySelector('#am-root .azm-bar1');if(!bar||D.getElementById('azdj-open'))return;var b=D.createElement('button');b.type='button';b.id='azdj-open';b.textContent='🎛 NAHI DJ Mixer';b.style.cssText='display:block;width:100%;margin:10px 0 0;padding:12px;border-radius:14px;border:1.5px solid #18cfff;background:#061a36;color:#fff;font:800 15px sans-serif;cursor:pointer';b.onclick=window.azDjMixer;bar.after(b)}).observe(D.documentElement,{childList:true,subtree:true})})();
