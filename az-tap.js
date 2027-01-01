(function(){
if(!matchMedia('(pointer:coarse)').matches)return;
var st=document.createElement('style');
st.textContent='#nav button{touch-action:manipulation}#nav button:active{transform:scale(.92)}';
document.head.appendChild(st);
document.addEventListener('pointerdown',function(e){var b=e.target.closest&&e.target.closest('#nav button');if(!b)return;
  [].forEach.call(b.parentNode.children,function(x){x.classList.toggle('on',x===b)})},{passive:true,capture:true});
})();
