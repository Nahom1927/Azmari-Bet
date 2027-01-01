(function(){
/* PC home: 4 cards in fixed places. Phones are not touched. */
var v=document.getElementById('view');if(!v)return;
if(/Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent)))return;
var P='html body #view.azpc',st=document.createElement('style'),A=352,B=519;
st.textContent=
 P+'{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));grid-column-gap:14px;align-content:start}'
+P+'>*{grid-column:1/-1;min-width:0}'
+P+'::after{content:"";grid-column:1/-1;grid-row:calc(var(--r) + 1);height:'+B+'px;margin-bottom:14px;pointer-events:none}'
+P+'>.hero,'+P+'>section.ad,'+P+'>#azseason,'+P+'>#azal{margin:0 0 14px!important;box-sizing:border-box;width:100%;align-self:start}'
+P+'>.hero,'+P+'>section.ad{grid-row:var(--r);height:'+A+'px!important;min-height:'+A+'px!important;max-height:'+A+'px!important;overflow:hidden}'
+P+'>#azseason,'+P+'>#azal{grid-row:calc(var(--r) + 1);height:'+B+'px!important;min-height:'+B+'px!important;max-height:'+B+'px!important;overflow-x:hidden;overflow-y:auto}'
+P+'>.hero,'+P+'>#azseason{grid-column:1}'
+P+'>section.ad,'+P+'>#azal{grid-column:2}'
+P+'>.hero .azw-pics{top:0!important;bottom:0!important}'
+P+'>section.ad .adt,'+P+'>section.ad .ads{height:100%}'
+P+'>section.ad .ads img{flex:1 1 0;min-height:0;width:100%;height:0!important;aspect-ratio:auto!important;object-fit:cover!important}'
+P+'>#azseason{display:flex;flex-direction:column;gap:12px;border-radius:16px}'
+P+'>#azseason>div{margin:0!important;flex:0 0 auto;box-sizing:border-box}'
+P+'>#azseason>div:last-child{flex:1 0 auto}'
+P+'>#azseason img{display:block;width:100%;height:425px!important;object-fit:contain!important}'
+P+' #azal .row{display:grid!important;grid-template-columns:repeat(3,96px);grid-auto-rows:108px;justify-content:space-evenly;grid-gap:12px;overflow:visible;padding:0}'
+P+' #azal .sq{width:100%!important;height:108px!important}'
+P+' #azal .sq img{width:100%;height:100%;object-fit:cover}'
+P+' #azal .t,'+P+' #azal .a{display:none}';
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
