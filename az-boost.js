function azK(n){n=+n||0;function s(d,u){return Math.floor(n/(d/10))/10+u}return n>=1e6?s(1e6,'M'):n>=1e3?s(1e3,'k'):String(n)}
(function(){
var sb,box;
function el(t,text,p,css){var e=document.createElement(t);e.textContent=text;if(css)e.style.cssText=css;p.appendChild(e);return e}
function btn(text,p,fn){var b=el('button',text,p,'margin:4px 4px 0 0;padding:6px 10px;border:0;border-radius:8px;background:#1684ff;color:#fff;font:600 13px system-ui;cursor:pointer');b.type='button';b.onclick=fn;return b}
function client(){sb=sb||window.azSupabase||window.__azbSb||window.supabase.createClient('https://rnqizccrzbolsynfsxbu.supabase.co','sb_publishable_1pbzO1FOGTjIjjE-yF7d1A__OFPESB2');return sb}
function add(id,v,l,reset){client().rpc('az_admin_boost',{p_id:id,p_views:v,p_likes:l,p_reset:!!reset}).then(function(r){if(r.error)alert(r.error.message);else load()})}
function ask(id,kind){var n=Math.floor(Number(prompt('How many '+kind+' to add?')));if(n>0&&n<=90000000)add(id,kind==='views'?n:0,kind==='likes'?n:0)}
function legends(wrap){Promise.all([client().rpc('azb_legend_public'),client().rpc('az_boost_rows')]).then(function(a){
  if(a[0].error||a[1].error){el('p','Legends: '+(a[0].error||a[1].error).message,wrap);return}
  var added={};(a[1].data||[]).forEach(function(x){added[x.item_key.split(':').pop()]=+x.likes});
  el('h3','👑 Legends',wrap);
  (a[0].data||[]).forEach(function(L){var id=String(L.id),s=el('div','',wrap,'border-top:1px solid #d4a017;padding:10px 0');
    el('b',L.name,s);el('div','❤ real '+azK(L.likes)+' + added '+azK(added[id]||0),s,'margin:4px 0;color:#ffd76a');
    var pick=el('select','',s,'margin:4px 6px 0 0;padding:6px;border-radius:8px');
    [10,50,100,500,1000,5000,10000,50000,100000,500000,1000000,5000000].forEach(function(n){el('option',azK(n),pick).value=n});
    btn('+ ❤ Likes',s,function(){add(id,0,+pick.value)});
    btn('🎲 Random',s,function(){add(id,0,10+Math.floor(Math.random()*(+pick.value-9)))});
    btn('Custom ❤',s,function(){ask(id,'likes')});
    btn('Reset',s,function(){add(id,0,0,true)}).style.background='#b3364a';
  });
  el('h3','Posts',wrap);
})}
function auto(id,s,rows){var w=el('div','',s,'margin-top:8px;padding:8px;border:1px dashed #2a6fae;border-radius:10px');
  rows.then(function(q){if(q.error){w.textContent='Auto: '+q.error.message;return}
    var a=(q.data||[]).filter(function(x){return x.post_id===id})[0],inp={};
    [['likes','❤ per hour',10],['views','👁 per hour',100],['step_likes','❤ increase each hour',0],['step_views','👁 increase each hour',0]].forEach(function(f){
      var l=el('label',f[1],w,'display:inline-block;width:48%;margin-right:2%;font-size:12px'),i=el('input','',l,'display:block;width:100%;box-sizing:border-box;padding:7px;border-radius:8px;border:0');
      i.type='number';i.min=0;i.value=a?a[f[0]]:f[2];i.disabled=!!a;inp[f[0]]=i});
    function n(k){return Math.max(0,Math.floor(+inp[k].value||0))}
    btn(a?'⏱ Auto Boost: ON (tap to stop)':'⏱ Auto Boost: OFF (tap to start)',w,function(){
      client().rpc('az_autoboost_set',{p_id:id,p_on:!a,p_likes:n('likes'),p_views:n('views'),p_step_likes:n('step_likes'),p_step_views:n('step_views')}).then(function(r){if(r.error)alert(r.error.message);else load()})}).style.background=a?'#138a4b':'#555f75';
  })}
function load(){client().rpc('az_admin_boost_list').then(function(r){
  box.textContent='';btn('✕ Close',box,function(){box.style.display='none'});
  btn('🏆 Pick winner',box,function(){client().rpc('az_admin_pick_winner').then(function(q){
    if(q.error)return alert(q.error.message);
    var w=q.data&&q.data[0];
    alert(w?'🏆 '+w.name+'\n'+w.email+'\n\nComment: '+w.comment+'\n\nPeople entered: '+w.entries:'No comments from users in the last 7 days.')})});
  if(r.error){el('p',r.error.message+' (log in as admin first)',box);return}
  legends(el('div','',box));
  var rows=Promise.resolve(client().rpc('az_autoboost_rows'));
  r.data.forEach(function(x){
    var s=el('div','',box,'border-top:1px solid #2a4a7a;padding:10px 0;margin-top:8px');
    el('b',x.title,s);
    el('div','👁 real '+azK(x.real_views)+' + added '+azK(x.add_views)+'   ❤ real '+azK(x.real_likes)+' + added '+azK(x.add_likes),s,'margin:4px 0;color:#9fd0ff');
    var pick=el('select','',s,'margin:4px 6px 0 0;padding:6px;border-radius:8px;font:600 13px system-ui');
    [10,50,100,500,1000,5000,10000,50000,100000,500000,1000000,5000000,10000000,50000000,90000000].forEach(function(n){el('option',azK(n),pick).value=n});
    btn('🚀 Boost both',s,function(){var n=+pick.value;add(x.id,n,Math.round(n/10))});
    btn('🎲 Random',s,function(){var v=10+Math.floor(Math.random()*(+pick.value-9));add(x.id,v,Math.round(v*(0.05+Math.random()*0.1)))});
    btn('+ 👁 Views',s,function(){add(x.id,+pick.value,0)});btn('+ ❤ Likes',s,function(){add(x.id,0,+pick.value)});
    btn('Custom 👁',s,function(){ask(x.id,'views')});btn('Custom ❤',s,function(){ask(x.id,'likes')});
    btn('Reset',s,function(){add(x.id,0,0,true)}).style.background='#b3364a';
    auto(x.id,s,rows);
    el('div','👤 '+x.owner+'  ·  📅 '+new Date(x.posted).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}),s,'margin-top:8px;color:#8fb4e8;font-size:12px');
  });
})}
var open=btn('🚀 Boost',document.body,function(){box.style.display='block';box.textContent='Loading…';load()});
open.style.cssText+=';position:fixed;right:14px;bottom:14px;z-index:99998';
box=el('div','',document.body,'display:none;position:fixed;inset:0;z-index:99999;overflow:auto;background:#06122e;color:#fff;font:14px system-ui;padding:16px');
})();
