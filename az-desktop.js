(function(){
if(!matchMedia('(pointer:fine)').matches)return;
var D=document,R=D.documentElement,box,top,spot=null,albums=[],tries=0;
function el(t,c,p,text){var e=D.createElement(t);if(c)e.className=c;if(text)e.textContent=text;if(p)p.appendChild(e);return e}
function go(p,text,v,c){var b=el('button',c,p,text);b.type='button';b.setAttribute('data-go',v);return b}
var P='html.azpc ',H='html.azpc.azhome ';
el('style','',D.head,P+'body{background:#06122e}'+P+'#nav{display:none!important}'+P+'body{padding-top:76px!important}'+H+'body{padding-top:0!important}'+
'#azpt{position:fixed;top:0;left:0;right:0;height:76px;z-index:900;display:flex;align-items:center;gap:8px;padding:0 max(32px,calc(50% - 590px));background:#06122e;border-bottom:1px solid #12264d;font:600 14px system-ui}#azpt b{margin-right:auto;color:#f2c76b;font:700 22px Georgia,serif}'+
'#azpt button,#azpc button,#azpc a{border:0;background:none;color:#fff;font:600 14px system-ui;cursor:pointer;padding:10px 14px;text-decoration:none}#azpt button.on{border-bottom:2px solid #3cc8ff}'+
'#azpt .cta,#azpc .cta{background:linear-gradient(90deg,#3cc8ff,#1684ff);color:#06122e;border-radius:10px;padding:12px 28px}#azpc .line{border:1px solid #3cc8ff;border-radius:10px;padding:11px 28px}'+
H+'#app{max-width:none!important;width:100%!important;margin:0!important}'+H+'#view{max-width:1180px!important;margin:0 auto!important;padding:0 24px 48px!important}'+
H+'#app>:not(#view):not(#nav),'+H+'#view>:not(#azpc):not(#azseason){display:none!important}#azpc{display:none;color:#fff;font-family:system-ui;box-sizing:border-box;max-width:1228px;margin:0 auto;padding:92px 24px 48px!important}'+H+'#azpc{display:block}'+
'#azpc .hero2{display:grid;grid-template-columns:2fr 3fr;gap:24px;align-items:center}#azpc .hero2 img{width:100%;height:400px;object-fit:cover;object-position:top;border-radius:16px}'+
'#azpc small{color:#f2c76b;letter-spacing:3px;font-weight:700}#azpc h1{font:700 58px/1.1 Georgia,serif;margin:16px 0}#azpc h1 span{display:block;color:#3cc8ff}#azpc .row{display:flex;gap:12px;margin-top:20px}'+
'#azpc .low{display:grid;grid-template-columns:2fr 3fr;gap:24px;margin-top:20px}#azpc .spot{display:flex;gap:16px;padding:12px;border:1px solid #1d3f73;border-radius:16px;background:#0b1c42}#azpc .spot img{width:120px;height:150px;object-fit:cover;border-radius:10px}#azpc .spot h3{font-size:24px;margin:10px 0}'+
'#azpc h2{font:700 20px Georgia,serif;margin:0 0 12px}#azpc .alb{display:grid;grid-template-columns:repeat(5,1fr);gap:14px}#azpc .alb>*{padding:0;display:block;text-align:left;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}#azpc .alb img{display:block;width:100%;aspect-ratio:1;object-fit:cover;border-radius:12px;margin-bottom:8px}');
el('style','',D.head,'@media (max-width:999px){#azpt{padding:0 8px!important;gap:0!important;overflow-x:auto}#azpt b{display:none}#azpt button{padding:8px!important;white-space:nowrap;flex:none}#azpc{padding:88px 12px 32px!important}#azpc .hero2,#azpc .low{grid-template-columns:minmax(0,1fr)!important}#azpc h1{font-size:40px!important}#azpc .hero2 img{height:auto!important;max-height:360px}#azpc .alb{grid-template-columns:repeat(3,minmax(0,1fr))!important}}');
R.classList.add('azpc');
function draw(){
  box.textContent='';
  var h=el('div','hero2',box),l=el('div','',h);
  el('small','',l,'AZMARI MUSIC ACADEMY');var t=el('h1','',l,'Learn. Play.');el('span','',t,'Inspire.');
  el('p','',l,'Music for all! The fear of the Lord is the beginning of wisdom.');
  var r=el('div','row',l);go(r,'Join now','academy','cta');go(r,'View events','events','line');
  el('img','',h).src='img/academy5.webp';
  var low=el('div','low',box),s=el('div','spot',low),a=el('div','',low);
  if(spot){var ph=(spot.photos||[])[0];if(ph)el('img','',s).src=ph.url||ph;var i=el('div','',s);el('small','',i,'ARTIST SPOTLIGHT');el('h3','',i,spot.name);go(i,'Read more','legends','line')}
  else s.style.visibility='hidden';
  if(albums.length){el('h2','',a,'New albums & singles');var g=el('div','alb',a);
    albums.forEach(function(x){var ok=/^https?:/i.test(x.link||''),c=el(ok?'a':'div','',g);if(ok){c.href=x.link;c.target='_blank';c.rel='noopener'}
      if(x.cover_url)el('img','',c).src=x.cover_url;el('span','',c,x.title)})}
}
function fix(){
  var v=D.getElementById('view'),on=D.querySelector('#nav button.on'),page=on&&on.getAttribute('data-go');
  R.classList.toggle('azhome',page==='home');
  [].forEach.call(top.querySelectorAll('[data-go]'),function(b){b.classList.toggle('on',b.className.indexOf('cta')<0&&b.getAttribute('data-go')===page)});
  if(page==='home'&&box.parentNode!==v)v.insertBefore(box,v.firstChild);
}
function load(){var c=window.azSupabase;if(!c){if(tries++<40)setTimeout(load,500);return}
  c.rpc('azb_legend_public').then(function(r){if(!r.error&&r.data&&r.data[0]){spot=r.data[0];draw()}});
  c.from('az_albums').select('title,cover_url,link').eq('status','approved').order('created_at',{ascending:false}).limit(5).then(function(r){if(!r.error&&r.data){albums=r.data;draw()}})}
top=el('div','',D.body);top.id='azpt';el('b','',top,'Azmari አዝማሪ');
[['Home','home'],['Academy','academy'],['Events','events'],['Bands','bands'],['Shop','store'],['More','more']].forEach(function(x){go(top,x[0],x[1])});
go(top,'Join now','academy','cta');
box=el('div');box.id='azpc';draw();
new MutationObserver(fix).observe(D.getElementById('view'),{childList:true});setInterval(fix,300);fix();load();
})();
