/* every post card shows only the owner's current profile picture */
(function(){
  var map=null,busy=false;
  function load(){var c=window.azSupabase;if(!c||!c.rpc||busy)return;busy=true;
    c.rpc('az_post_owner_pics').then(function(r){busy=false;if(!r||r.error||!Array.isArray(r.data))return;
      var m={};r.data.forEach(function(x){m[x.post_id]=x.pic});map=m;paint()},function(){busy=false})}
  function paint(){if(!map)return;
    [].forEach.call(document.querySelectorAll('.azb-card[data-pid] .av[data-act="prof"]'),function(b){
      var pic=map[b.closest('.azb-card').getAttribute('data-pid')]||'';
      if(!/^(https:\/\/|data:image\/(jpeg|png|webp);base64,)/.test(pic))pic='';
      var im=b.querySelector('img');
      if(b.getAttribute('data-azpic')===pic&&(pic?im&&im.getAttribute('src')===pic:!im))return;
      b.setAttribute('data-azpic',pic);
      if(!pic){b.innerHTML=avatar(b.getAttribute('data-v')||'?');return}
      im=document.createElement('img');im.alt='';im.style.cssText='width:100%;height:100%;border-radius:50%;object-fit:cover';
      im.onerror=function(){map[b.closest('.azb-card').getAttribute('data-pid')]='';paint()};
      im.src=pic;b.textContent='';b.appendChild(im)})}
  new MutationObserver(paint).observe(document.documentElement,{childList:true,subtree:true});
  var n=0,w=setInterval(function(){if(window.azSupabase||++n>60){clearInterval(w);load()}},500);
  setInterval(load,60000);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)load()});
})();
