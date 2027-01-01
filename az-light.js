(function(){
if(!matchMedia('(pointer:coarse)').matches)return;
var real=window.setInterval;
window.setInterval=function(fn,ms){
  if(typeof fn!=='function'||!(ms>=500&&ms<3000))return real.apply(window,arguments);
  var args=[].slice.call(arguments,2);
  return real.call(window,function(){if(!document.hidden)fn.apply(window,args)},ms)};
})();
