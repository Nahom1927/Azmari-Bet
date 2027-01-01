(function(){
function label(e){return e.textContent.replace(/[^A-Za-z]/g,'').toLowerCase()}
function set(e,css){for(var k in css)e.style.setProperty(k,css[k],'important')}
function fix(){
  document.querySelectorAll('button,a').forEach(function(call){
    if(label(call)!=='call')return;
    var box=call.parentElement,list=null;
    for(var i=0;i<3&&box;i++,box=box.parentElement){
      if(box.querySelector('.azsoc'))return;
      var b=[].filter.call(box.querySelectorAll('button,a'),function(e){return /^(chat|call|reserve|group)$/.test(label(e))});
      if(b.some(function(e){return label(e)==='chat'})){list=b;break}
    }
    if(!list)return;
    set(box,{display:'grid','grid-template-columns':'1fr 1fr',gap:'10px',height:'auto'});
    list.forEach(function(e){
      for(var p=e.parentElement;p&&p!==box;p=p.parentElement)set(p,{display:'contents'});
      set(e,{position:'static',width:'100%',height:'48px','min-height':'0',margin:'0',transform:'none','align-self':'start',display:'flex','align-items':'center','justify-content':'center',gap:'6px'});
    });
  });
}
new MutationObserver(fix).observe(document.documentElement,{childList:true,subtree:true});
fix();setInterval(fix,800);
})();
