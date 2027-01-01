(function(){
function shrink(file){
  if(!(file instanceof Blob)||!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size<150000)return Promise.resolve(file);
  return createImageBitmap(file,{imageOrientation:'from-image'}).then(function(img){
    var k=Math.min(1,1600/Math.max(img.width,img.height)),c=document.createElement('canvas');
    c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);
    var x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(img,0,0,c.width,c.height);
    return new Promise(function(done){c.toBlob(function(w){
      if(w&&w.type==='image/webp')return done(w);
      if(file.type==='image/png')return done(file);
      c.toBlob(done,'image/jpeg',0.85)},'image/webp',0.85)});
  }).then(function(out){
    if(!out||out.size>=file.size)return file;
    console.log('photo compressed',Math.round(file.size/1024)+'KB to '+Math.round(out.size/1024)+'KB');
    return out;
  }).catch(function(){return file});
}
var timer=setInterval(function(){
  var c=window.azSupabase;if(!c||!c.storage)return;
  var p=Object.getPrototypeOf(c.storage.from('avatars'));
  clearInterval(timer);
  ['upload','update'].forEach(function(name){
    var old=p[name];
    p[name]=function(path,body,opts){var self=this;
      return shrink(body).then(function(b){
        var o=b!==body?Object.assign({},opts,{contentType:b.type}):opts;
        return old.call(self,path,b,o)})};
  });
},300);
})();
