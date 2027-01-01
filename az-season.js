(function(){
var list=[],box,last='';
try{list=JSON.parse(localStorage.getItem('az_season_cache'))||[]}catch(e){}
function el(t,css,p,text){var e=document.createElement(t);e.style.cssText=css;if(text)e.textContent=text;p.appendChild(e);return e}
function build(){box=document.createElement('div');box.id='azseason';
  list.forEach(function(x){var c=el('div','margin:12px 0;border-radius:16px;overflow:hidden;border:1px solid #d4a017;background:#071226;color:#fff',box);
    if(x.img&&x.img.indexOf('data:image/')===0)el('img','display:block;width:100%',c).src=x.img;
    var b=el('div','padding:12px',c);el('b','font-size:17px',b,x.title);if(x.body)el('div','margin-top:6px;white-space:pre-wrap',b,x.body)})}
function paint(){var v=document.getElementById('view');
  if(!v||!list.length||!document.querySelector('#nav [data-go="home"].on'))return;
  var w=v.querySelector('.hero');
  if(w){if(box.previousElementSibling!==w)w.parentNode.insertBefore(box,w.nextSibling)}else if(box.parentNode!==v)v.insertBefore(box,v.firstChild)}
function load(){var c=window.azSupabase;if(!c)return setTimeout(load,1000);
  c.from('az_season').select('title,body,img').gte('until',new Date().toLocaleDateString('en-CA')).order('id',{ascending:false}).limit(3).then(function(r){
    if(r.error||!r.data)return;var k=JSON.stringify(r.data);try{localStorage.setItem('az_season_cache',k)}catch(e){}
    if(k===last)return;last=k;if(box)box.remove();list=r.data;build();paint()})}
if(list.length){last=JSON.stringify(list);build();paint()}
load();setInterval(paint,300);
})();
