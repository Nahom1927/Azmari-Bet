setInterval(function(){
  if(document.getElementById('azboostbtn'))return;
  function find(t){return [].filter.call(document.querySelectorAll('button,a,span,div'),function(e){return e.textContent.trim()===t}).pop()}
  var v=find('Verify'),r=find('Remove tick');
  if(!v||!r)return;
  var b=document.createElement('button');b.id='azboostbtn';b.type='button';b.textContent='🚀 Boost posts';
  b.className=v.className;b.style.cssText=v.style.cssText;
  b.style.display='block';b.style.width='100%';b.style.marginTop='8px';b.style.gridColumn='1 / -1';
  b.onclick=function(){location.href='admin-boost.html'};
  var row=v.parentElement;
  if(row.contains(r)&&!row.querySelector('input'))row.insertAdjacentElement('afterend',b);else r.insertAdjacentElement('afterend',b);
},700);
