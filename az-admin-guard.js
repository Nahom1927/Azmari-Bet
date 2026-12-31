(function(){
var f=window.fetch.bind(window);
window.fetch=function(input,opts){
  var u=typeof input==='string'?input:String((input&&input.url)||input);
  var m=u.match(/^(https:\/\/[^\/]+)\/auth\/v1\/token\?grant_type=password/);
  if(!m)return f(input,opts);
  var email='';try{email=JSON.parse(opts.body).email||''}catch(e){}
  var old=new Headers(opts&&opts.headers),h={'content-type':'application/json'};
  ['apikey','authorization'].forEach(function(k){if(old.get(k))h[k]=old.get(k)});
  function rpc(n,b){return f(m[1]+'/rest/v1/rpc/'+n,{method:'POST',headers:h,body:JSON.stringify(b)})}
  return rpc('az_login_check',{p_email:email}).then(function(r){return r.json()}).catch(function(){return true}).then(function(ok){
    if(ok===false){
      var d=document.createElement('div');d.innerHTML=window.__azLockout||'';
      if(d.firstChild)document.body.appendChild(d.firstChild);
      return new Response('{"msg":"Locked"}',{status:400,headers:{'content-type':'application/json'}})}
    return f(input,opts).then(function(res){
      if(res.status!==400)return res;
      return rpc('az_intrusion_log',{p_kind:'admin-login-failed',p_actor:email,p_info:location.pathname})
        .then(function(r){if(!r.ok)r.text().then(function(t){console.warn('log failed',t)})})
        .catch(function(){}).then(function(){return res})})})};
})();
