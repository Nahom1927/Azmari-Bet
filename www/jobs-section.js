(function () {
  "use strict";
  var SB_URL = "https://rnqizccrzbolsynfsxbu.supabase.co";
  var SB_KEY = "sb_publishable_1pbzO1FOGTjIjjE-yF7d1A__OFPESB2";
  var PROFILE_KEY = "azmari_embedded_profile_v220";
  var JOBS_LOCAL_KEY = "azmari_job_offers_v220";

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function sbHeaders() { return { apikey: SB_KEY, Authorization: "Bearer " + SB_KEY, "Content-Type": "application/json", Prefer: "return=representation" }; }
  function normPhone(v) {
    var raw = String(v || "").trim(); if (!raw) return "";
    var d = raw.replace(/[^\d]/g, ""); if (!d) return raw;
    if (d.indexOf("251") === 0 && d.length >= 12) return "+" + d;
    if (d.charAt(0) === "0" && d.length >= 10) return "+251" + d.slice(1);
    return raw.charAt(0) === "+" ? "+" + d : d;
  }
  function getProfile() { try { return JSON.parse(localStorage.getItem(PROFILE_KEY) || "null"); } catch (e) { return null; } }
  function lockProfile(p) {
    var ex = getProfile(); if (ex && ex.locked && ex.name && ex.phone) return ex;
    var c = { name: String((p && p.name) || "").trim(), phone: normPhone(p && p.phone), role: "Member", locked: true, saved_at: new Date().toISOString() };
    if (!c.name || c.phone.replace(/\D/g, "").length < 9) return null;
    try { localStorage.setItem(PROFILE_KEY, JSON.stringify(c)); } catch (e) {}
    return c;
  }
  function loadLocal() { try { var a = JSON.parse(localStorage.getItem(JOBS_LOCAL_KEY) || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function saveLocal(a) { try { localStorage.setItem(JOBS_LOCAL_KEY, JSON.stringify(a)); } catch (e) {} }
  async function fetchRemote() {
    try {
      var res = await fetch(SB_URL + "/rest/v1/user_entries?kind=eq.job_offer&order=id.desc&limit=100", { headers: sbHeaders() });
      if (!res.ok) return []; var rows = await res.json(); if (!Array.isArray(rows)) return [];
      return rows.map(function (r) {
        var d = r.data || {};
        return { id: "sb-" + r.id, role_title: d.role_title || "Music Opportunity", venue_or_org: d.venue_or_org || "", pay_info: d.pay_info || "Negotiable", location: d.location || "", poster_name: d.poster_name || r.name || "Employer", poster_phone: normPhone(d.poster_phone || r.phone), details: d.details || "", approved: d.approved === true };
      });
    } catch (e) { return []; }
  }
  async function publish(job) {
    var res = await fetch(SB_URL + "/rest/v1/user_entries", { method: "POST", headers: sbHeaders(), body: JSON.stringify({ kind: "job_offer", phone: job.poster_phone, name: job.poster_name, data: Object.assign({}, job, { approved: false }) }) });
    if (!res.ok) throw new Error("Could not submit job offer (" + res.status + ")");
    return res.json();
  }

  var CSS = "#azmari-jobs-section{max-width:640px;margin:20px auto;padding:16px;box-sizing:border-box;color:#e8f6ff;font-family:-apple-system,system-ui,sans-serif}"
    + "#azmari-jobs-section *{box-sizing:border-box}"
    + ".azj-head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:14px}.azj-head h2{margin:0;font-size:20px}"
    + ".azj-btn{padding:9px 14px;border-radius:12px;border:1px solid #00d5ff;background:#071a2e;color:#9af0ff;font-weight:700;font-size:13px;cursor:pointer}"
    + ".azj-form,.azj-card{background:#071a2e;border:1px solid rgba(0,213,255,.35);border-radius:16px;padding:14px;margin-bottom:14px}"
    + ".azj-form h3{margin:0 0 4px;font-size:16px}.azj-sub{margin:0 0 10px;font-size:12px;opacity:.75}"
    + ".azj-step{margin:12px 0 6px;font-size:12px;font-weight:800;letter-spacing:.6px;text-transform:uppercase;color:#7fe9ff}"
    + ".azj-form label{display:block;margin:8px 0 4px;font-size:13px;font-weight:600}"
    + ".azj-form input,.azj-form textarea{width:100%;padding:11px 12px;border-radius:12px;border:1px solid rgba(0,213,255,.4);background:#030712;color:#e8f6ff;font-size:15px}"
    + ".azj-form input[readonly]{opacity:.65}"
    + ".azj-submit{width:100%;margin-top:14px;padding:13px;border-radius:14px;border:0;background:linear-gradient(135deg,#f7d85a,#00e5d0);color:#04121f;font-weight:800;font-size:15px;cursor:pointer}"
    + ".azj-status{margin-top:10px;font-size:13px;min-height:18px}.azj-status.err{color:#ff8a8a}"
    + ".azj-top{display:flex;justify-content:space-between;gap:8px;align-items:flex-start}.azj-title{font-size:17px;font-weight:800}"
    + ".azj-pay{white-space:nowrap;font-weight:800;color:#7fe9ff;font-size:14px}"
    + ".azj-chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.azj-chip{padding:3px 10px;border-radius:999px;background:rgba(0,213,255,.12);border:1px solid rgba(0,213,255,.3);font-size:12px}"
    + ".azj-det{margin:6px 0;font-size:14px;opacity:.9;white-space:pre-wrap}.azj-by{font-size:12px;opacity:.7;margin-bottom:10px}"
    + "a.azj-call{display:flex;align-items:center;justify-content:center;width:100%;min-height:44px;border:1.5px solid #00e5ff;border-radius:14px;background:linear-gradient(180deg,#0a2236,#061523);color:#b8f6ff;font-weight:700;font-size:14px;text-decoration:none;text-shadow:0 0 6px #00e5ff;box-shadow:0 0 4px #00e5ff,0 0 12px rgba(0,229,255,.65),0 0 26px rgba(0,229,255,.35),inset 0 0 12px rgba(0,229,255,.25)}"
    + "a.azj-call:active{transform:scale(.98)}.azj-empty{text-align:center;opacity:.7;font-size:14px;padding:18px}";

  function render() {
    if (document.getElementById("azmari-jobs-section")) return;
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    var box = document.createElement("section"); box.id = "azmari-jobs-section";
    box.innerHTML = '<div class="azj-head"><h2>Job Offers</h2><button type="button" class="azj-btn" id="azj-refresh">Refresh</button></div>'
      + '<form class="azj-form" id="azj-form" novalidate><h3>Post a job offer</h3><p class="azj-sub">Free. An admin approves every post before it is listed for all users.</p>'
      + '<div class="azj-step">1 · The job</div><label for="azj-title">Role title *</label><input id="azj-title" maxlength="80" placeholder="e.g. Krar player, sound engineer">'
      + '<label for="azj-org">Venue / band / studio</label><input id="azj-org" maxlength="80">'
      + '<div class="azj-step">2 · Details</div><label for="azj-pay">Pay</label><input id="azj-pay" maxlength="60" placeholder="e.g. ETB 1,500 per night">'
      + '<label for="azj-loc">Location</label><input id="azj-loc" maxlength="80" placeholder="e.g. Bole, Addis Ababa">'
      + '<label for="azj-det">Schedule and requirements</label><textarea id="azj-det" rows="3" maxlength="300"></textarea>'
      + '<div class="azj-step">3 · Your contact</div><label for="azj-name">Your name *</label><input id="azj-name" maxlength="60">'
      + '<label for="azj-phone">Your phone *</label><input id="azj-phone" type="tel" placeholder="09...">'
      + '<div class="azj-sub" id="azj-lock" style="margin-top:6px"></div>'
      + '<button type="submit" class="azj-submit">Submit for admin approval</button><div class="azj-status" id="azj-status"></div></form>'
      + '<div id="azj-list"></div>';
    document.body.appendChild(box);
    var $ = function (id) { return box.querySelector("#" + id); };
    function say(m, bad) { var s = $("azj-status"); s.textContent = m; s.className = "azj-status" + (bad ? " err" : ""); }
    function syncProfile() {
      var p = getProfile();
      if (p && p.locked) { $("azj-name").value = p.name; $("azj-phone").value = p.phone; $("azj-name").readOnly = true; $("azj-phone").readOnly = true; $("azj-lock").textContent = "Your name and phone are saved and cannot be changed."; }
      else $("azj-lock").textContent = "Enter your name and phone once. They are saved and locked after your first post.";
    }
    function paint(list) {
      var L = $("azj-list");
      if (!list.length) { L.innerHTML = '<div class="azj-empty">No approved job offers yet.</div>'; return; }
      L.innerHTML = list.map(function (j) {
        var tel = String(j.poster_phone || "").replace(/[^\d+]/g, "");
        return '<article class="azj-card"><div class="azj-top"><div class="azj-title">' + esc(j.role_title) + '</div><div class="azj-pay">' + esc(j.pay_info) + '</div></div>'
          + '<div class="azj-chips">' + (j.venue_or_org ? '<span class="azj-chip">' + esc(j.venue_or_org) + '</span>' : '') + (j.location ? '<span class="azj-chip">' + esc(j.location) + '</span>' : '') + '</div>'
          + (j.details ? '<div class="azj-det">' + esc(j.details) + '</div>' : '') + '<div class="azj-by">Posted by ' + esc(j.poster_name) + '</div>'
          + (tel ? '<a class="azj-call" href="tel:' + esc(tel) + '">\uD83D\uDCDE Call</a>' : '') + '</article>';
      }).join("");
    }
    async function load() { var r = await fetchRemote(); paint([].concat(r, loadLocal()).filter(function (j) { return j && j.approved === true; })); }
    $("azj-refresh").addEventListener("click", load);
    $("azj-form").addEventListener("submit", async function (ev) {
      ev.preventDefault();
      var title = $("azj-title").value.trim();
      if (!title) { say("Write the role title.", true); return; }
      var locked = lockProfile({ name: $("azj-name").value, phone: $("azj-phone").value });
      if (!locked) { say("Enter your name and a valid phone number.", true); return; }
      syncProfile();
      var job = { id: "local-" + Date.now(), role_title: title, venue_or_org: $("azj-org").value.trim(), pay_info: $("azj-pay").value.trim() || "Negotiable", location: $("azj-loc").value.trim(), poster_name: locked.name, poster_phone: locked.phone, details: $("azj-det").value.trim(), approved: false };
      var a = loadLocal(); a.unshift(job); saveLocal(a);
      try { await publish(job); say("Submitted. Your post will appear after admin approval."); }
      catch (e) { say("Saved on this device, waiting for admin approval (" + e.message + ").", true); }
      ["azj-title", "azj-org", "azj-pay", "azj-loc", "azj-det"].forEach(function (id) { $(id).value = ""; });
      load();
    });
    syncProfile(); load();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render); else render();
})();
