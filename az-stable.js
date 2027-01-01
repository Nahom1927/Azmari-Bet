(function(){
var v=document.getElementById('view'),season,album;if(!v)return;
function fix(){
  if(!document.querySelector('#nav [data-go="home"].on'))return;
  var hero=v.querySelector('.hero');if(!hero)return;
  season=document.getElementById('azseason')||season;album=document.getElementById('azal')||album;
  var at=hero;
  [season,album].forEach(function(c){if(!c)return;if(at.nextElementSibling!==c)at.parentNode.insertBefore(c,at.nextElementSibling);at=c})}
new MutationObserver(fix).observe(v,{childList:true,subtree:true});fix();
})();
