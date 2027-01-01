(function(){
var TEXTS=['👏 ጎበዝ!','🔥 Love it','🎵 Great sound','❤️ በጣም ደስ ይላል','🙌 Keep going'];
function add(){
  [].forEach.call(document.querySelectorAll('.azsoc-f'),function(f){
    if(f.parentNode.querySelector('.azrep'))return;
    var input=f.querySelector('input'),row=document.createElement('div');row.className='azrep';
    row.style.cssText='display:flex;gap:6px;overflow-x:auto;padding:8px 10px;flex:none';
    TEXTS.forEach(function(t){
      var b=document.createElement('button');b.type='button';b.textContent=t;
      b.style.cssText='flex:none;padding:7px 12px;border-radius:16px;border:1px solid #2b6fae;background:#0c2547;color:#fff;font-size:13px;white-space:nowrap';
      b.onclick=function(){input.value=t;input.focus()};
      row.appendChild(b)});
    f.parentNode.insertBefore(row,f)})}
new MutationObserver(add).observe(document.documentElement,{childList:true,subtree:true});
add();
})();
