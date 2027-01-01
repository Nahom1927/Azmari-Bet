(function(){
var map={};
function K(n){function s(d,u){return Math.floor(n/(d/10))/10+u}return n>=1e6?s(1e6,'M'):n>=1e3?s(1e3,'k'):String(n)}
function load(){var c=window.azSupabase;if(!c)return;c.rpc('az_boost_rows').then(function(r){
  if(!r||r.error||!r.data)return;var m={};r.data.forEach(function(x){m[x.item_key.split(':').pop()]=+x.likes});map=m},function(){})}
function paint(){[].forEach.call(document.querySelectorAll('[data-lg]'),function(b){
  var t='\u2764 '+K((+b.getAttribute('data-n')||0)+(map[b.getAttribute('data-lg')]||0));if(b.textContent!==t)b.textContent=t})}
setTimeout(load,1500);setInterval(load,30000);setInterval(paint,500);
})();
