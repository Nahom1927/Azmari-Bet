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
