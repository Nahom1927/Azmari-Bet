function azK(n){n=+n||0;function s(d,u){return Math.floor(n/(d/10))/10+u}return n>=1e6?s(1e6,'M'):n>=1e3?s(1e3,'k'):String(n)}
(function(){
var map={},UU=/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
function load(){var c=window.azSupabase;if(!c){setTimeout(load,200);return}c.rpc('az_boost_rows').then(function(r){
  if(!r||r.error||!r.data)return;var m={};r.data.forEach(function(x){m[x.item_key.split(':').pop()]=+x.likes});map=m;try{localStorage.setItem('az_bl',JSON.stringify(m))}catch(e){}paint()},function(){})}
function idNear(bar){
  var node=bar.parentElement;
  for(var i=0;i<6&&node;i++,node=node.parentElement){
    var found={};
    [node].concat([].slice.call(node.querySelectorAll('*'))).forEach(function(e){
      [].forEach.call(e.attributes,function(a){var m=a.name.indexOf('data-')===0&&UU.exec(a.value);if(m)found[m[0].toLowerCase()]=1})});
    var ids=Object.keys(found);
    if(ids.length)return ids.length===1?ids[0]:'';
  }
  return '';
}
function paint(){
  [].forEach.call(document.querySelectorAll('.azsoc[data-k]'),function(bar){
    if(UU.test(bar.getAttribute('data-k')))return;
    var em=bar.querySelector('.l em'),add=map[idNear(bar)];if(!em)return;
    
    var n=(+em.getAttribute('data-n')||0)+(add||0),t=azK(n);
    if(em.textContent!==t)em.textContent=t;
    em.setAttribute('data-shown',t);em.classList.toggle('z',!n);
  })}
try{map=JSON.parse(localStorage.getItem('az_bl'))||{}}catch(e){}
new MutationObserver(function(list){if(list.some(function(x){var t=x.target;return (t.closest&&t.closest('.azsoc'))||[].some.call(x.addedNodes,function(n){return n.querySelector&&(n.matches('.azsoc')||n.querySelector('.azsoc'))})}))paint()}).observe(document.documentElement,{childList:true,subtree:true});
load();paint();setInterval(load,30000);setInterval(paint,250);
})();
