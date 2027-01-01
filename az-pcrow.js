(function(){
var v=document.getElementById('view');if(!v)return;
var st=document.createElement('style');
st.textContent='@media (min-width:1000px) and (hover:hover) and (pointer:fine){'
+'html body .azpc{display:grid!important;grid-template-columns:minmax(0,2fr) minmax(0,1fr);column-gap:12px;align-items:start;align-content:start}'
+'html body .azpc>*{grid-column:1/-1;min-width:0}'
+'html body .azpc>.azpc-slide{grid-column:1;grid-row:var(--r)/span 2;margin:0!important}'
+'html body .azpc>#azseason{grid-column:2;grid-row:var(--r)}'
+'html body .azpc>#azal{grid-column:2;grid-row:calc(var(--r) + 1);margin:0!important}'
+'html body .azpc.azpc-nos>#azal{grid-row:var(--r)/span 2}'
+'html body .azpc>#azseason>div{margin:0 0 12px!important}'
+'html body .azpc>#azseason img{height:300px;object-fit:contain;background:#040c1f}'
+'html body .azpc #azal .row{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-height:300px;overflow-y:auto}'
+'html body .azpc #azal .sq{width:100%!important;height:auto!important;aspect-ratio:1}'
+'}';
document.head.appendChild(st);
function mark(){
  var al=document.getElementById('azal'),p=al&&al.parentElement,slide=null,hero=null,row=1;
  if(p&&document.querySelector('#nav [data-go="home"].on'))[].forEach.call(p.children,function(c){
    if(c.id==='azal'||c.id==='azseason')return;
    if(!hero&&(c.matches('.hero')||c.querySelector('.hero')))hero=c;
    else if(!slide&&c.querySelector('img')&&/Music for all|Join now/i.test(c.textContent))slide=c});
  [].forEach.call(document.querySelectorAll('.azpc,.azpc-slide'),function(e){if(e!==p)e.classList.remove('azpc','azpc-nos');if(e!==slide)e.classList.remove('azpc-slide')});
  if(!p)return;
  if(!hero||!slide){p.classList.remove('azpc','azpc-nos');return}
  for(var e=p.firstElementChild;e&&e!==hero;e=e.nextElementSibling)if(e.offsetHeight)row++;
  p.style.setProperty('--r',row+1);p.classList.add('azpc');slide.classList.add('azpc-slide');
  p.classList.toggle('azpc-nos',!document.getElementById('azseason'))}
new MutationObserver(mark).observe(v,{childList:true,subtree:true});setInterval(mark,700);mark();
})();
