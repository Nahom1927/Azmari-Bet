(function(){
/* PC home: 4 cards */
var v=document.getElementById('view');if(!v)return;
if(/Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent)))return;
var P='html body #view.azpc',st=document.createElement('style');
st.textContent=
 P+'{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));grid-column-gap:12px;align-items:start;align-content:start}'
+P+'>*{grid-column:1/-1;min-width:0}'
+P+'>.hero,'+P+'>section.ad,'+P+'>#azseason,'+P+'>#azal{margin:0 0 12px!important;box-sizing:border-box;width:100%}'
+P+'>.hero{grid-column:1;grid-row:var(--r);height:330px!important;min-height:0!important;overflow:hidden}'
+P+'>section.ad{grid-column:2;grid-row:var(--r);height:330px;display:flex;flex-direction:column}'
+P+'>section.ad .adt{flex:1;min-height:0}'
+P+'>section.ad .ads{height:100%}'
+P+'>section.ad .ads img{flex:1 1 0;height:0!important;min-height:0;width:100%;aspect-ratio:auto!important;object-fit:cover!important}'
+P+'>#azseason{grid-column:1;grid-row:calc(var(--r) + 1);height:520px;overflow-y:auto;border-radius:16px}'
+P+'>#azseason>div{margin:0!important;min-height:100%;box-sizing:border-box}'
+P+'>#azseason img{width:100%;height:425px;object-fit:cover}'
+P+'>#azal{grid-column:2;grid-row:calc(var(--r) + 1);height:520px;overflow-y:auto}'
+P+'.azpc-nos>#azal{grid-column:1/-1;height:auto}'
+P+' #azal .row{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));grid-gap:10px;justify-items:center;overflow:visible;padding:0}'
+P+' #azal .sq{width:96px!important;height:108px!important}'
+P+' #azal .t,'+P+' #azal .a{display:none}';
document.head.appendChild(st);
function mark(){
  var home=document.querySelector('#nav [data-go="home"].on'),hero=v.querySelector('.hero'),ad=v.querySelector('section.ad'),al=document.getElementById('azal');
  if(!home||!hero||!ad||!al||hero.parentNode!==v||ad.parentNode!==v||al.parentNode!==v||window.innerWidth<760){v.classList.remove('azpc','azpc-nos');return}
  var row=1,e=v.firstElementChild,c;
  for(;e&&e!==hero;e=e.nextElementSibling){c=getComputedStyle(e);if(c.display!=='none'&&c.position!=='absolute'&&c.position!=='fixed')row++}
  v.style.setProperty('--r',row);v.classList.add('azpc');
  v.classList.toggle('azpc-nos',!document.getElementById('azseason'))}
new MutationObserver(mark).observe(v,{childList:true,subtree:true});
window.addEventListener('resize',mark);setInterval(mark,700);mark();
})();
