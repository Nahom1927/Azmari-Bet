(function(){
var ac;
function audio(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}return ac}
['pointerdown','keydown'].forEach(function(e){document.addEventListener(e,audio,true)});
function tone(type,from,to,start,len){var a=audio();if(!a)return;var o=a.createOscillator(),g=a.createGain(),t=a.currentTime+start;
  o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+len);
  g.gain.setValueAtTime(0.2,t);g.gain.exponentialRampToValueAtTime(0.001,t+len);
  o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+len)}
function sounds(){
  for(var i=0;i<5;i++){tone('sawtooth',400,1400,i*0.5,0.25);tone('square',1400,300,i*0.5+0.25,0.25)}
  for(var j=0;j<9;j++)tone('triangle',320-j*14,190-j*8,2.7+j*0.19,0.14);
  setTimeout(function(){try{var u=new SpeechSynthesisUtterance('Ha ha ha! Get lost!');
    var v=speechSynthesis.getVoices().filter(function(v){return /samantha|victoria|karen|female|zira/i.test(v.name)})[0];
    if(v)u.voice=v;u.pitch=1.4;speechSynthesis.speak(u)}catch(e){}},4500)}
window.azShowLock=function(){
  if(document.getElementById('azlock'))return;
  var d=document.createElement('div');d.id='azlock';
  d.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#14213d;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font:900 34px Arial;text-align:center';
  d.innerHTML='<style>#azlock .b{transform-origin:150px 260px;animation:azj .22s ease-in-out infinite alternate}#azlock .f{transform-origin:232px 185px;animation:azw .3s ease-in-out infinite alternate}@keyframes azj{to{transform:scale(1.04,.95)}}@keyframes azw{from{transform:rotate(-20deg)}to{transform:rotate(20deg)}}</style>'
  +'<svg viewBox="0 0 300 300" style="width:min(80vw,340px)"><g class="b">'
  +'<path d="M105 250v35M195 250v35" stroke="#2b2d42" stroke-width="30" stroke-linecap="round"/>'
  +'<ellipse cx="150" cy="200" rx="95" ry="70" fill="#5a7d3a"/><path d="M58 215h184" stroke="#2b2d42" stroke-width="12"/>'
  +'<path d="M70 180Q25 205 62 230" stroke="#f2b880" stroke-width="22" fill="none" stroke-linecap="round"/>'
  +'<circle cx="150" cy="95" r="60" fill="#f2b880"/><path d="M88 75Q150 0 212 75Z" fill="#3f5a28"/>'
  +'<path d="M115 90q13-16 26 0M159 90q13-16 26 0" stroke="#222" stroke-width="6" fill="none"/>'
  +'<path d="M112 110Q150 175 188 110Z" fill="#6b1020"/><path d="M118 112h64v9h-64z" fill="#fff"/></g>'
  +'<g class="f"><path d="M232 185L260 135" stroke="#f2b880" stroke-width="22" stroke-linecap="round"/><path d="M262 130V88" stroke="#f2b880" stroke-width="12" stroke-linecap="round"/></g></svg>'
  +'<div>HA HA HA! GET LOST!</div>';
  document.body.appendChild(d);sounds()};
})();

(function(){
var toon=window.azShowLock;
window.azShowLock=function(){
  if(document.getElementById('azvid')||document.getElementById('azlock'))return;
  var box=document.createElement('div');box.id='azvid';
  box.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#000;display:flex;align-items:center;justify-content:center';
  var v=document.createElement('video');v.src='/az-lock.mp4?v=1';v.playsInline=true;v.style.cssText='max-width:100%;max-height:100%';
  box.appendChild(v);document.body.appendChild(box);
  var done=false;function next(){if(done)return;done=true;v.pause();box.remove();toon()}
  v.onended=next;v.onerror=next;
  box.onclick=function(){v.muted=false;v.play()};
  v.play().catch(function(){v.muted=true;v.play().catch(next)});
  setTimeout(next,45000);
};
})();
