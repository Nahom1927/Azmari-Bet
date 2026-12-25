addEventListener('click',function(e){
  var b=e.target.closest('button,a,[role=button],li,div');
  if(b&&b.textContent.length<60&&/nahi\s*dj/i.test(b.textContent)){
    e.preventDefault();e.stopImmediatePropagation();
    location.href='nahi-dj-mixer.html?v='+Date.now();
  }
},true);
