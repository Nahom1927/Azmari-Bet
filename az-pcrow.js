(function(){
/* PC home: 4 cards in fixed places. Phones are not touched. */
var v=document.getElementById('view');if(!v)return;
if(/Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent)))return;
var P='html body #view.azpc',st=document.createElement('style'),A=240,B=540;
st.textContent=
 P+'{display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr))!important;gap:0 14px!important;grid-column-gap:14px;align-content:start}'
+P+'>*{grid-column:1/-1;min-width:0}'
+P+'::after{content:"";grid-column:1/-1;grid-row:calc(var(--r) + 1);height:'+B+'px;margin-bottom:14px;pointer-events:none}'
+P+'>.hero,'+P+'>section.ad,'+P+'>#azseason,'+P+'>#azal{margin:0 0 14px!important;box-sizing:border-box;width:100%;align-self:start}'
+P+'>.hero,'+P+'>section.ad{grid-row:var(--r);height:'+A+'px!important;min-height:'+A+'px!important;max-height:'+A+'px!important;overflow:hidden}'
+P+'>#azseason,'+P+'>#azal{grid-row:calc(var(--r) + 1);height:'+B+'px!important;min-height:'+B+'px!important;max-height:'+B+'px!important;overflow-x:hidden;overflow-y:auto}'
+P+'>.hero,'+P+'>#azseason{grid-column:1/4!important}'
+P+'>section.ad,'+P+'>#azal{grid-column:4/7!important}'
+P+'>section.ad .adt,'+P+'>section.ad .ads{height:100%}'
+P+'>section.ad .ads img{flex:1 1 0;min-height:0;width:100%;height:0!important;aspect-ratio:auto!important;object-fit:cover!important}'
+P+'>#azseason{display:flex;flex-direction:column;gap:12px;border-radius:16px}'
+P+'>#azseason>div{margin:0!important;flex:0 0 auto;box-sizing:border-box}'
+P+'>#azseason>div:last-child{flex:1 0 auto}'
+P+'>#azseason img{display:block;width:100%;height:425px!important;object-fit:contain!important}'
+P+' #azal .row{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;width:100%;max-width:450px;margin:0 auto;overflow:visible;padding:0}'
+P+' #azal .al{width:100%!important;max-width:none!important;border-radius:12px;box-shadow:0 6px 16px rgba(0,0,0,.45)}'
+P+' #azal .sq{width:100%!important;max-width:none!important;min-width:0!important;max-height:none!important;height:auto!important;aspect-ratio:1/1!important;object-fit:cover}'
+P+' #azal .t{display:block;position:absolute;left:1px;right:1px;bottom:1px;margin:0;padding:18px 8px 6px;border-radius:0 0 11px 11px;font-weight:600;font-size:12px;background:linear-gradient(transparent,rgba(2,8,31,.92));pointer-events:none}'
+P+' #azal .a{display:none}';
/* events and bands: 3 in a row */
var G='html body #view[data-aztc=band]:not(.azpc),html body #view [data-aztc=band],html body #view #azev-list';
st.textContent+=G+'{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:14px!important}'
+P+'>.azb-card{grid-column:span 2!important;align-self:start;margin:0 0 14px!important;min-width:0}'
+'html body #view .azb-card .azb-ss{height:190px!important;aspect-ratio:auto!important}'
+'html body #view .azb-card>img,html body #view .azb-card .azb-body>img{width:100%;height:190px!important;object-fit:cover!important}'
+'html body #view .azb-card .azb-acts{flex-wrap:wrap}';
/* albums on top in one row, slideshow below */
st.textContent+=
 P+'>#azal{grid-row:var(--r)!important;height:'+A+'px!important;min-height:'+A+'px!important;max-height:'+A+'px!important;overflow:hidden!important}'
+P+'>section.ad{grid-row:calc(var(--r) + 1)!important;height:'+B+'px!important;min-height:'+B+'px!important;max-height:'+B+'px!important}'
+P+' #azal .row{display:flex!important;flex-wrap:nowrap;gap:12px;max-width:none;overflow-x:auto!important;overflow-y:hidden;padding:0 0 8px;scrollbar-width:thin}'
+P+' #azal .al{flex:0 0 150px!important;width:150px!important}';
/* seasonal card: soft backdrop from its own picture */
var C=P+'>#azseason>div';
st.textContent+=
 C+'{position:relative;isolation:isolate;overflow:hidden;border:1px solid rgba(160,205,255,.22)!important;background:#071226!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 10px 30px rgba(0,0,0,.35)}'
+C+'::before{content:"";position:absolute;left:0;right:0;top:0;height:425px;z-index:-1;background:var(--azbg) center/cover no-repeat;filter:blur(30px) saturate(1.25) brightness(.55);transform:scale(1.2)}'
+P+'>#azseason>div>img{box-sizing:border-box;padding:16px 0;filter:drop-shadow(0 14px 22px rgba(0,0,0,.6))}'
+P+'>#azseason>div>img+div{position:relative;flex:1;padding:14px 18px 18px!important;line-height:1.7;background:linear-gradient(180deg,#0c1c3d,#071226);border-top:1px solid rgba(231,196,120,.55)}'
+P+'>#azseason>div>img+div>b{display:block;font-size:19px!important;letter-spacing:.2px}'
+P+'>#azseason>div>img+div>div{color:#c9d6ee;font-size:14px}';
setInterval(function(){[].forEach.call(document.querySelectorAll('#azseason>div>img'),function(i){
  if(i.parentNode.azbg!==i.src){i.parentNode.azbg=i.src;i.parentNode.style.setProperty('--azbg','url("'+i.src+'")')}})},700);
/* event and band photos: show the whole picture, soft backdrop fills the sides */
var W='html body #view .azb-card ';
st.textContent+=
 W+'.azb-ss{height:280px!important;background:#071226!important}'
+W+'.azb-sl{overflow:hidden}'
+W+'.azb-sl::before{content:"";position:absolute;inset:-30px;background:var(--azph) center/cover no-repeat;filter:blur(22px) brightness(.5)}'
+W+'.azb-sl>img{position:relative;width:100%!important;height:100%!important;object-fit:contain!important;object-position:center!important;transform:none!important;animation:none!important}';
setInterval(function(){[].forEach.call(document.querySelectorAll('#view .azb-sl>img'),function(i){
  var p=i.parentNode,u=i.getAttribute('src');if(p.azph!==u){p.azph=u;p.style.setProperty('--azph','url("'+u+'")')}})},700);
/* slideshow picture lines up with the left card */
var R=P+'>section.ad .ads';
st.textContent+=
 R+'{position:relative;isolation:isolate;overflow:hidden;background:#071226!important}'
+R+'::before{content:"";position:absolute;left:0;right:0;top:0;height:425px;z-index:-1;background:var(--azad) center/cover no-repeat;filter:blur(30px) saturate(1.25) brightness(.55);transform:scale(1.2)}'
+R+' img{box-sizing:border-box;flex:0 0 425px!important;height:425px!important;width:100%;padding:16px 0;object-fit:contain!important;background:transparent!important;filter:drop-shadow(0 14px 22px rgba(0,0,0,.6))}'
+R+' .adc{flex:1;padding:14px 18px 38px!important;background:linear-gradient(180deg,#0c1c3d,#071226)!important;border-top:1px solid rgba(231,196,120,.55)}'
+R+' .adc b{display:block;font-size:19px!important}';
setInterval(function(){[].forEach.call(document.querySelectorAll('#view section.ad .ads>img'),function(i){
  var p=i.parentNode,u=i.getAttribute('src');if(p.azad!==u){p.azad=u;p.style.setProperty('--azad','url("'+u+'")')}})},700);
document.head.appendChild(st);
function mark(){
  var home=document.querySelector('#nav [data-go="home"].on'),hero=v.querySelector('.hero');
  if(!home||!hero||hero.parentNode!==v||window.innerWidth<760){v.classList.remove('azpc');return}
  var row=1,e=v.firstElementChild,c;
  for(;e&&e!==hero;e=e.nextElementSibling){c=getComputedStyle(e);if(c.display!=='none'&&c.position!=='absolute'&&c.position!=='fixed')row++}
  v.style.setProperty('--r',row);v.classList.add('azpc')}
new MutationObserver(mark).observe(v,{childList:true,subtree:true});
window.addEventListener('resize',mark);setInterval(mark,700);mark();
})();
