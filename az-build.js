var fs=require("fs"),path=require("path"),M="/tmp/azb/node_modules/";
var terser=require(M+"terser"),csso=require(M+"csso"),before=0,after=0,bad=[];
async function mj(c){try{var r=await terser.minify(c,{compress:true,mangle:true,format:{comments:false}});return r.code&&r.code.length<c.length?r.code:c}catch(e){bad.push("js");return c}}
function mc(c){try{var r=csso.minify(c,{restructure:false}).css;return r.length<c.length?r:c}catch(e){bad.push("css");return c}}
async function mh(h){var out="",last=0,re=/<(style|script)([^>]*)>([\s\S]*?)<\/\1>/gi,m;
 while((m=re.exec(h))){out+=h.slice(last,m.index);var t=m[1].toLowerCase(),a=m[2],b=m[3],nb=b;
  if(t==="style")nb=mc(b);else if(!/src=/i.test(a)&&!(/type=/i.test(a)&&!/text\/javascript/i.test(a)))nb=await mj(b);
  out+="<"+m[1]+a+">"+nb+"</"+m[1]+">";last=re.lastIndex}
 return out+h.slice(last)}
var files=[];
function walk(d){fs.readdirSync(d).forEach(function(n){
 if(/^(node_modules|\.git|android|ios|www|docs|_old|supabase)$/.test(n)||/\.min\.(js|css)$/.test(n)||n==="sw.js")return;
 var p=path.join(d,n),st=fs.statSync(p);if(st.isDirectory())walk(p);else if(/\.(js|css|html)$/.test(n))files.push(p)})}
(async function(){walk(".");
 for(var f of files){var s=fs.readFileSync(f,"utf8"),o=/\.js$/.test(f)?await mj(s):/\.css$/.test(f)?mc(s):await mh(s);
  before+=s.length;after+=o.length;
  ["www","docs"].forEach(function(d){var t=path.join(d,f);fs.mkdirSync(path.dirname(t),{recursive:true});fs.writeFileSync(t,o)})}
 console.log(files.length+" files: "+Math.round(before/1024)+" KB -> "+Math.round(after/1024)+" KB");
 if(bad.length)console.log(bad.length+" pieces could not be minified and were kept as they were")})();
