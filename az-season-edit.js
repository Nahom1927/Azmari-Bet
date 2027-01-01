(function(){
var f=document.getElementById('f');if(!f)return;
var box=document.createElement('div'),cv=document.createElement('canvas'),img=null,ratio=16/9,look='Original',zoom=1,cx=.5,cy=.5,last=null,job=0;
var LOOKS={Original:[1,1,1,0,1],Dim:[.7,.7,.74,-6,.9],Dream:[1.08,1,1.1,24,.85],Bright:[1,1,1,30,1],Warm:[1.12,1.02,.86,5,1.05],Cool:[.88,1,1.14,3,1.05],Vivid:[1,1,1,0,1.45],'B&W':[1,1,1,5,0],Sepia:[1.2,1,.8,8,.15],Gold:[1.15,1.05,.75,8,1.15],Sunset:[1.2,.95,.9,6,1.2],Night:[.75,.82,1.1,-18,.9],Fade:[1,1,1,28,.65],Green:[.92,1.1,.94,2,1.1]};
var light=0,con=1,first=null,marks=[];
box.hidden=true;cv.style.cssText='width:100%;border-radius:12px;touch-action:none;cursor:move;display:block';
function row(names,pick,on){var r=document.createElement('div');r.style.cssText='display:flex;flex-wrap:wrap;gap:6px';
  names.forEach(function(n){var b=document.createElement('button');b.type='button';b.textContent=n;b.style.cssText='width:auto;flex:1;padding:9px 6px;font-size:13px';
    b.onclick=function(){pick(n);mark();draw(450);save()};r.appendChild(b)});
  marks.push(mark);function mark(){[].forEach.call(r.children,function(b){b.style.background=b.textContent===on()?'#1684ff':'#17305c'})}mark();box.appendChild(r)}
box.appendChild(cv);
var z=document.createElement('input');z.type='range';z.min=1;z.max=4;z.step=.01;z.value=1;box.appendChild(z);
var SHAPES={Wide:16/9,Square:1,Tall:4/5};
row(Object.keys(SHAPES),function(n){ratio=SHAPES[n]},function(){return Object.keys(SHAPES).filter(function(n){return SHAPES[n]===ratio})[0]});
row(Object.keys(LOOKS),function(n){look=n},function(){return look});
function turn(w,h,fn){if(!img)return;var c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d');fn(x);x.drawImage(img,0,0);img=c;cx=cy=.5}
function slider(text,set){var l=document.createElement('label');l.textContent=text;var i=document.createElement('input');i.type='range';i.min=-50;i.max=50;i.value=0;
  i.oninput=function(){set(+i.value);draw(450)};i.onchange=save;l.appendChild(i);box.appendChild(l);return i}
var ls=slider('☀ Light',function(v){light=v}),cs=slider('◐ Contrast',function(v){con=1+v/100});
function clear(){look='Original';light=0;con=1;zoom=1;z.value=1;ls.value=0;cs.value=0;cx=cy=.5;marks.forEach(function(m){m()})}
row(['⟲ Left','⟳ Right','⇋ Flip','↺ Reset'],function(n){if(!img)return;var W=img.width,H=img.height;
  if(n==='↺ Reset'){img=first;ratio=16/9;clear();return}
  if(n==='⇋ Flip')turn(W,H,function(x){x.translate(W,0);x.scale(-1,1)});
  else turn(H,W,function(x){if(n==='⟳ Right'){x.translate(H,0);x.rotate(Math.PI/2)}else{x.translate(0,W);x.rotate(-Math.PI/2)}})},function(){return ''});
f.insertAdjacentElement('afterend',box);
function area(){var w=Math.min(img.width,img.height*ratio)/zoom,h=w/ratio;
  var x=Math.max(0,Math.min(img.width-w,cx*img.width-w/2)),y=Math.max(0,Math.min(img.height-h,cy*img.height-h/2));
  cx=(x+w/2)/img.width;cy=(y+h/2)/img.height;return{x:x,y:y,w:w,h:h}}
function draw(max){if(!img)return;var a=area(),W=Math.max(1,Math.round(Math.min(max,a.w)));cv.width=W;cv.height=Math.max(1,Math.round(W/ratio));
  var c=cv.getContext('2d');c.drawImage(img,a.x,a.y,a.w,a.h,0,0,cv.width,cv.height);
  if(look==='Original'&&!light&&con===1)return;var L=LOOKS[look],d=c.getImageData(0,0,cv.width,cv.height),p=d.data;
  for(var i=0;i<p.length;i+=4){var g=.3*p[i]+.59*p[i+1]+.11*p[i+2];for(var k=0;k<3;k++)p[i+k]=((g+(p[i+k]-g)*L[4])*L[k]+L[3]-128)*con+128+light}
  c.putImageData(d,0,0)}
// the cropped, filtered picture replaces the chosen file, so "Post to Home" sends it
function save(){if(!img||!f.files.length)return;job++;draw(900);
  var s=atob(cv.toDataURL('image/jpeg',.85).split(',')[1]),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
  var t=new DataTransfer();t.items.add(new File([u],'season.jpg',{type:'image/jpeg'}));f.files=t.files}
f.addEventListener('change',function(){var file=f.files[0];job++;img=null;box.hidden=true;if(!file)return;
  var i=new Image(),u=URL.createObjectURL(file);i.onload=function(){URL.revokeObjectURL(u);img=first=i;clear();box.hidden=false;draw(450);save()};i.src=u});
z.oninput=function(){zoom=+z.value;draw(450)};z.onchange=save;
cv.onpointerdown=function(e){last=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)};
cv.onpointermove=function(e){if(!last||!img)return;var a=area(),s=a.w/cv.clientWidth;cx-=(e.clientX-last[0])*s/img.width;cy-=(e.clientY-last[1])*s/img.height;last=[e.clientX,e.clientY];draw(450)};
cv.onpointerup=cv.onpointercancel=function(){if(last){last=null;save()}};
setInterval(function(){if(img&&!f.files.length){img=null;box.hidden=true}},500);
})();
