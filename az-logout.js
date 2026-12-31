setInterval(function(){
  var g=[].find.call(document.querySelectorAll('a,button,span,div,p'),function(e){return e.textContent.trim()==='Continue as guest'&&!e.children.length});
  if(!g||document.getElementById('azlogout'))return;
  var b=document.createElement('button');b.id='azlogout';b.type='button';b.textContent='ውጣ · Log out';
  b.style.cssText='display:block;margin:12px auto;padding:10px 24px;border:1px solid #ff6b6b;border-radius:20px;background:transparent;color:#ff6b6b;font-size:14px';
  b.onclick=function(){
    var c=window.azSupabase||window.__azbSb;
    if(!c){alert('Please wait and try again');return}
    c.auth.signOut({scope:'local'}).then(function(){location.reload()});
  };
  g.insertAdjacentElement('afterend',b);
},500);
