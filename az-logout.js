(function(){
function clearBoxes(){[].forEach.call(document.querySelectorAll('input[type=email],input[type=password]'),function(i){i.value='';i.dispatchEvent(new Event('input',{bubbles:true}))})}
if(sessionStorage.getItem('azout')){sessionStorage.removeItem('azout');[500,1500,3000,6000].forEach(function(t){setTimeout(clearBoxes,t)})}
function out(){
  var all=[window.azSupabase,window.__azbSb].filter(Boolean).map(function(c){return c.auth.signOut({scope:'local'}).catch(function(){})});
  Promise.race([Promise.all(all),new Promise(function(r){setTimeout(r,3000)})]).then(function(){
    Object.keys(localStorage).forEach(function(k){if(/^sb-.*-auth-token/.test(k)||k==='acct'||k==='azb_acct_keep')localStorage.removeItem(k)});
    sessionStorage.setItem('azout','1');clearBoxes();location.reload();
  });
}
setInterval(function(){
  var g=[].find.call(document.querySelectorAll('a,button,span,div,p'),function(e){return e.textContent.trim()==='Continue as guest'&&!e.children.length});
  if(!g||document.getElementById('azlogout'))return;
  var b=document.createElement('button');b.id='azlogout';b.type='button';b.textContent='ውጣ';
  b.style.cssText='display:block;margin:12px auto;padding:10px 28px;border:1px solid #ff6b6b;border-radius:20px;background:transparent;color:#ff6b6b;font-size:14px';
  b.onclick=out;g.insertAdjacentElement('afterend',b);
},500);
})();
