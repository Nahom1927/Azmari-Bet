(function(){
if(!matchMedia('(pointer:coarse)').matches||typeof render!=='function')return;
var full=render,kept={},shown=view,TABS=['home','academy','store','events','more'];
window.render=function(){
  var box=document.getElementById('view'),lang=document.documentElement.lang;
  if(view!==shown&&TABS.indexOf(view)>=0){
    if(TABS.indexOf(shown)>=0){var old=document.createDocumentFragment();while(box.firstChild)old.appendChild(box.firstChild);kept[shown+'|'+lang]={n:old,t:Date.now()}}
    var hit=kept[view+'|'+lang];
    if(hit&&Date.now()-hit.t<60000){
      delete kept[view+'|'+lang];shown=view;box.innerHTML='';box.appendChild(hit.n);
      [].forEach.call(document.querySelectorAll('#nav button'),function(b){b.classList.toggle('on',b.getAttribute('data-go')===view)});
      window.scrollTo(0,0);window.render.sv=view;
      if(typeof T!=='undefined'&&T.on)stopMic();
      if(typeof adInit==='function')adInit();if(typeof sndSync==='function')sndSync();return}
  }else if(view===shown)kept={};
  shown=view;full();
};
})();
