setInterval(function(){
  var a=document.getElementById('azboostbtn');
  if(!a||document.getElementById('azseasonbtn'))return;
  var b=a.cloneNode();b.id='azseasonbtn';b.textContent='🎉 Seasonal post';b.onclick=function(){location.href='admin-season.html'};
  a.insertAdjacentElement('afterend',b);
},700);
