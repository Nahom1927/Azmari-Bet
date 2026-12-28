/* Events only: its own photo upload, same payment step as before. */
(function () {
  var BASE = "https://rnqizccrzbolsynfsxbu.supabase.co";
  var KEY = "sb_publishable_1pbzO1FOGTjIjjE-yF7d1A__OFPESB2";
  var busy = false;

  function shrink(file) {
    return new Promise(function (ok, no) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var s = Math.min(1, 1280 / Math.max(im.width, im.height));
        var c = document.createElement("canvas");
        c.width = Math.round(im.width * s);
        c.height = Math.round(im.height * s);
        var x = c.getContext("2d");
        x.fillStyle = "#fff";
        x.fillRect(0, 0, c.width, c.height);
        x.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) { b ? ok(b) : no(new Error("Could not prepare the photo")); }, "image/jpeg", 0.82);
      };
      im.onerror = function () { URL.revokeObjectURL(url); no(new Error("Could not read this photo. Use a JPG or PNG.")); };
      im.src = url;
    });
  }

  async function upload(blob) {
    var path = "post-event-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + ".jpg";
    var r = await fetch(BASE + "/storage/v1/object/azmari-post-media/" + path, {
      method: "POST", headers: { apikey: KEY, "Content-Type": "image/jpeg" }, body: blob
    });
    if (!r.ok) throw new Error("Upload refused (" + r.status + ") " + (await r.text()));
    return BASE + "/storage/v1/object/public/azmari-post-media/" + path;
  }

  function pick() {
    if (busy) return;
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async function () {
      var file = input.files[0];
      if (!file) return;
      var m = M.event || (M.event = { p: [], v: null });
      if (m.p.length >= 3) { toast("Maximum 3 photos"); return; }
      busy = true;
      try {
        toast("Uploading photo...");
        if (window.azEditPhoto) { try { file = await window.azEditPhoto(file); } catch (x) {} } toast("Uploading photo..."); m.p.push(await upload(await shrink(file)));
        render();
        toast("Photo uploaded");
      } catch (e) {
        alert("Event photo: " + e.message);
      }
      busy = false;
    };
    input.click();
  }

  // Take over only the Events "add photo" button.
  window.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('[data-act="mp"][data-v="event"]');
    if (!a) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!needAcct()) pick();
  }, true);

  // Keep the current payment function; only show event errors until closed.
  var pay = window.azSubmitPaidPost;
  if (pay) window.azSubmitPaidPost = async function (o) {
    var res = await pay.apply(this, arguments);
    if (o && o.kind === "event" && (!res || !res.ok)) alert("Event not saved: " + ((res && res.msg) || "unknown error"));
    return res;
  };
})();
