(function(){
/* PC home: 4 cards, natural shapes */
var v=document.getElementById('view');if(!v)return;
if(/Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent)))return;
var P='html body #view.azpc',st=document.createElement('style');
st.textContent=
 P+'{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));grid-column-gap:14px;align-content:start}'
+P+'>*{grid-column:1/-1;min-width:0}'
+P+'>.hero,'+P+'>section.ad,'+P+'>#azseason,'+P+'>#azal{margin:0 0 14px!important;box-sizing:border-box;width:100%;align-self:stretch}'
+P+'>.hero{grid-column:1;grid-row:var(--r);height:auto!important;min-height:330px!important}'
+P+'>section.ad{grid-column:2;grid-row:var(--r)}'
+P+'>#azseason{grid-column:1;grid-row:calc(var(--r) + 1);border-radius:16px;overflow:hidden}'
+P+'>#azseason>div{margin:0!important;height:100%;box-sizing:border-box}'
+P+'>#azseason img{display:block;width:100%;height:auto!important;max-height:440px;object-fit:contain!important}'
+P+'>#azal{grid-column:2;grid-row:calc(var(--r) + 1);max-height:600px;overflow-y:auto}'
+P+'.azpc-nos>#azal{grid-column:1/-1}'
+P+' #azal .row{display:grid!important;grid-template-columns:repeat(3,minmax(0,120px));justify-content:space-evenly;grid-gap:12px;overflow:visible;padding:0}'
+P+' #azal .sq{width:100%!important;height:auto!important;aspect-ratio:1/1}'
+P+' #azal .sq img{width:100%;height:100%;object-fit:cover}'
+P+' #azal .t,'+P+' #azal .a{display:none}';
st.textContent+=
 P+'>.hero .azw-pics{top:0!important;bottom:0!important}'
+P+'>#azseason{display:flex;flex-direction:column;gap:12px}'
+P+'>#azseason>div{height:auto!important;flex:0 0 auto}'
+P+'>#azseason>div:last-child{flex:1 0 auto}'
+P+'>#azseason img{height:425px!important;max-height:none!important}'
+P+'>#azal{min-height:519px;max-height:519px!important}'
+P+' #azal .row{grid-template-columns:repeat(3,96px)!important;grid-auto-rows:108px}'
+P+' #azal .sq{height:108px!important;aspect-ratio:auto!important}';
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
