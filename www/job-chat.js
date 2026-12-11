(function () {
  if (window.__jobchat) return; window.__jobchat = 1;
  var C = null, box = null, timer = null, fab = null, S = {}, kinds = {};
  try { kinds = JSON.parse(localStorage.getItem('jc_kinds') || '{}') || {}; } catch (x) { kinds = {}; }
  var BTN = 'padding:9px 12px;border-radius:10px;border:1px solid rgba(160,205,255,.15);background:#0d1530;color:#e6efff;font:inherit;cursor:pointer';
  var INP = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid rgba(160,205,255,.15);background:#0d1530;color:#e6efff;font:inherit;margin:4px 0 10px';
  function el(t, s, x) { var n = document.createElement(t); if (s) n.style.cssText = s; if (x != null) n.textContent = x; return n; }
  function toast(m) { try { if (typeof window.toast === 'function') return window.toast(m); } catch (x) {} alert(m); }
  function client() {
    if (C) return C;
    var o = window.azSupabase;
    if (o && o.rpc && o.auth) { C = o; return C; }
    for (var k in window) { try { var v = window[k]; if (v && typeof v === 'object' && typeof v.rpc === 'function' && v.auth && typeof v.auth.getSession === 'function') { C = v; return C; } } catch (x) {} }
    return null;
  }
  async function call(fn, args) {
    var c = client(); if (!c) return { error: { message: 'App is not ready. Reload the page.' } };
    try { var s = await c.auth.getSession(); if (!s.data.session && c.auth.signInAnonymously) await c.auth.signInAnonymously(); } catch (x) {}
    try { return await c.rpc(fn, args || {}); } catch (x) { return { error: { message: String((x && x.message) || x) } }; }
  }
  function ident() {
    var a = null; try { a = JSON.parse(localStorage.getItem('acct') || 'null'); } catch (x) {}
    var n = a && a.name, p = a && a.phone;
    if (!n || !p) { try { n = n || localStorage.getItem('bnd_name'); p = p || localStorage.getItem('bnd_phone'); } catch (x) {} }
    var d = String(p || '').replace(/\D/g, '').slice(-9);
    return n && d.length === 9 ? { n: String(n), p: '+251' + d } : null;
  }
  async function rpc(fn, args) {
    var r = await call(fn, args);
    if (r && r.error && /log in to your account/i.test(r.error.message || '')) {
      var id = ident();
      if (!id) { return { error: { message: 'Create your account first (the 👤 button), then try again.' } }; }
      var h = await call('evx_hello', { p_name: id.n, p_phone: id.p });
      r = h.error ? h : await call(fn, args);
    }
    return r;
  }
  function clock(t) { try { return new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); } catch (x) { return ''; } }
  function close() { clearInterval(timer); timer = null; if (box) { box.remove(); box = null; } refreshFab(); }

  function applyForm(p, onSend) {
    var ov = el('div', 'position:absolute;inset:0;z-index:3;background:rgba(3,8,20,.92);display:flex;align-items:center;justify-content:center;padding:16px');
    var c = el('div', 'width:100%;max-width:420px;background:#0d1530;border:1px solid rgba(160,205,255,.15);border-radius:14px;padding:14px');
    c.appendChild(el('div', 'font-weight:600;margin-bottom:8px', 'Job application'));
    var f = {};
    [['skill', 'Your main skill', 'Singer, drummer, keyboard', 40], ['exp', 'Years of experience', '5', 3], ['pay', 'Expected pay (birr)', '1500', 8]].forEach(function (z) {
      c.appendChild(el('label', 'font-size:13px;color:#8fa3d1', z[1]));
      var i = el('input', INP); i.placeholder = z[2]; i.maxLength = z[3]; i.autocomplete = 'off'; f[z[0]] = i; c.appendChild(i);
    });
    c.appendChild(el('label', 'font-size:13px;color:#8fa3d1', 'Note'));
    var n = el('textarea', INP + ';height:70px'); n.maxLength = 400; c.appendChild(n);
    var row = el('div', 'display:flex;gap:8px');
    var no = el('button', BTN + ';flex:1', 'Cancel'), go = el('button', BTN + ';flex:1;background:#0a66ff;border-color:#0a66ff', 'Send');
    no.onclick = function () { ov.remove(); };
    go.onclick = async function () {
      var L = ['Application for: ' + String(S.title || '').slice(0, 60)];
      if (f.skill.value.trim()) L.push('Skill: ' + f.skill.value.trim());
      if (f.exp.value.trim()) L.push('Experience: ' + f.exp.value.trim() + ' years');
      if (f.pay.value.trim()) L.push('Expected pay: ' + f.pay.value.trim() + ' birr');
      if (n.value.trim()) L.push('Note: ' + n.value.trim());
      if (L.length < 2) { toast('Add your skill or a note first'); return; }
      go.disabled = true;
      var ok = await onSend(L.join('\n'));
      if (ok) ov.remove(); else go.disabled = false;
    };
    row.appendChild(no); row.appendChild(go); c.appendChild(row); ov.appendChild(c); p.appendChild(ov);
  }

  function openChat(o) {
    S = { tid: o.tid || null, post: o.post || null, title: o.title || 'Job chat', kind: o.kind || '', role: o.role || 'client', blocked: false, mine: false, applied: false, phone: '' };
    close();
    var myBox = box = el('div', 'position:fixed;inset:0;z-index:99999;background:rgba(3,8,20,.86);display:flex;align-items:flex-end;justify-content:center');
    var p = el('div', 'position:relative;width:100%;max-width:520px;height:92%;background:#060b1a;color:#e6efff;border:1px solid rgba(160,205,255,.15);border-radius:18px 18px 0 0;display:flex;flex-direction:column;font:15px system-ui,sans-serif');
    var hd = el('div', 'display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid #1c2b57');
    var back = el('button', BTN, '←'); back.onclick = close;
    var tt = el('div', 'flex:1;min-width:0');
    var t1 = el('div', 'font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis', S.title), t2 = el('div', 'font-size:12px;color:#8fa3d1', '');
    tt.appendChild(t1); tt.appendChild(t2);
    var act = el('div', 'display:flex;gap:6px'), menu = el('button', BTN, '⋯');
    hd.appendChild(back); hd.appendChild(tt); hd.appendChild(act);
    var list = el('div', 'flex:1;overflow-y:auto;padding:12px 14px;display:flex;flex-direction:column;gap:8px');
    var foot = el('div', 'padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));border-top:1px solid #1c2b57');
    p.appendChild(hd); p.appendChild(list); p.appendChild(foot); box.appendChild(p); document.body.appendChild(box);
    box.addEventListener('click', function (e) { if (e.target === box) close(); });

    var draft = '', lastSig = '', lastMsig = null;
    function bubble(m) {
      var b = el('div', 'max-width:84%;padding:8px 11px;border-radius:14px;' + (m.mine ? 'align-self:flex-end;background:#0a66ff' : 'align-self:flex-start;background:#0d1530;border:1px solid rgba(160,205,255,.15)'));
      if (m.kind === 'apply') b.appendChild(el('div', 'font-size:12px;opacity:.85;margin-bottom:4px', '📝 Job application'));
      b.appendChild(el('div', 'white-space:pre-wrap;word-break:break-word', m.body));
      b.appendChild(el('div', 'font-size:11px;opacity:.7;text-align:right;margin-top:3px', clock(m.at) + (m.mine ? (m.seen ? ' ✓✓' : ' ✓') : '')));
      list.appendChild(b);
    }
    async function sendMsg(kind, body) {
      var r = await rpc('job_send', { p_post: S.post, p_thread: S.tid, p_kind: kind, p_body: body });
      if (r.error) { toast(r.error.message); return false; }
      if (!S.tid && r.data && r.data.thread) S.tid = r.data.thread;
      await load(); startPoll(); return true;
    }
    function draw() {
      var sig = [S.role, S.blocked, S.mine, S.applied, !!S.tid, S.phone ? 1 : 0].join();
      if (sig === lastSig) return; lastSig = sig;
      act.textContent = '';
      var d9 = String(S.phone || '').replace(/\D/g, '').slice(-9);
      if (S.role === 'owner' && d9.length === 9) { var a = el('a', BTN + ';text-decoration:none', '📞'); a.href = 'tel:+251' + d9; act.appendChild(a); }
      if (S.tid) act.appendChild(menu);
      foot.textContent = '';
      if (S.blocked) { foot.appendChild(el('div', 'color:#ff9b9b;text-align:center;font-size:14px', S.mine ? 'You blocked this chat. Use ⋯ to unblock.' : 'This chat is blocked.')); return; }
      if (S.role === 'client' && !S.applied && S.kind === 'job') {
        var ap = el('button', BTN + ';width:100%;margin-bottom:8px;background:#1f6b45;border-color:#1f6b45', '📝 Send job application');
        ap.onclick = function () { applyForm(p, function (body) { return sendMsg('apply', body); }); };
        foot.appendChild(ap);
      }
      var row = el('div', 'display:flex;gap:8px;align-items:flex-end');
      var ta = el('textarea', INP + ';margin:0;flex:1;height:44px;resize:none'); ta.maxLength = 1000; ta.placeholder = 'Write a message'; ta.value = draft;
      ta.oninput = function () { draft = ta.value; };
      var sd = el('button', BTN + ';background:#0a66ff;border-color:#0a66ff;height:44px', 'Send');
      sd.onclick = async function () {
        var v = ta.value.trim(); if (!v) return; sd.disabled = true;
        var ok = await sendMsg('text', v); sd.disabled = false;
        if (ok) { draft = ''; ta.value = ''; }
      };
      row.appendChild(ta); row.appendChild(sd); foot.appendChild(row);
    }
    async function load() {
      if (!S.tid) {
        if (lastMsig === null) { list.appendChild(el('div', 'color:#8fa3d1;text-align:center;margin:auto;padding:20px', 'Say hello' + (S.kind === 'job' ? ' or send your application.' : '.'))); lastMsig = ''; }
        draw(); return;
      }
      var r = await rpc('job_thread', { p_thread: S.tid });
      if (box !== myBox) return;
      if (r.error) { if (lastMsig === null) { list.textContent = ''; list.appendChild(el('div', 'color:#ff6b6b;padding:12px', r.error.message)); } return; }
      var d = r.data; S.role = d.role; S.blocked = !!d.thread.blocked; S.mine = !!d.thread.blocked_by_me; S.phone = d.thread.client_phone || '';
      S.applied = d.messages.some(function (m) { return m.kind === 'apply'; });
      t2.textContent = (d.role === 'owner' ? 'Applicant: ' : 'Poster: ') + (d.thread.peer || '');
      var msig = d.messages.map(function (m) { return m.id + (m.seen ? 's' : ''); }).join(',');
      if (msig !== lastMsig) { lastMsig = msig; list.textContent = ''; d.messages.forEach(bubble); list.scrollTop = list.scrollHeight; }
      draw();
    }
    function startPoll() { if (timer) return; timer = setInterval(function () { if (S.tid && !document.hidden) load(); }, 5000); }
    async function doBlock(on) { var r = await rpc('job_block', { p_thread: S.tid, p_on: on }); if (r.error) toast(r.error.message); await load(); }
    async function doReport() {
      if (!confirm('Report this chat? The admin will be able to read its last 20 messages.')) return;
      var why = prompt('What is wrong? (short reason)'); if (why === null) return;
      var r = await rpc('job_report', { p_thread: S.tid, p_reason: why });
      toast(r.error ? r.error.message : 'Reported. The admin will review it.');
    }
    menu.onclick = function () {
      var old = p.querySelector('[data-jc-menu]'); if (old) { old.remove(); return; }
      var m = el('div', 'position:absolute;right:12px;top:56px;z-index:2;background:#0d1530;border:1px solid rgba(160,205,255,.15);border-radius:12px;padding:6px;min-width:170px');
      m.setAttribute('data-jc-menu', '1');
      function item(txt, fn) { var b = el('button', BTN + ';display:block;width:100%;text-align:left;border:0;margin:0', txt); b.onclick = function () { m.remove(); fn(); }; m.appendChild(b); }
      if (S.blocked && S.mine) item('Unblock', function () { doBlock(false); });
      else if (!S.blocked) item('Block this chat', function () { if (confirm('Block this chat? Nobody can send messages until you unblock.')) doBlock(true); });
      item('Report to admin', doReport);
      p.appendChild(m);
    };
    load(); if (S.tid) startPoll();
  }

  async function openInbox() {
    close();
    var r = await rpc('job_inbox');
    box = el('div', 'position:fixed;inset:0;z-index:99999;background:rgba(3,8,20,.86);display:flex;align-items:flex-end;justify-content:center');
    var p = el('div', 'width:100%;max-width:520px;height:80%;background:#060b1a;color:#e6efff;border:1px solid rgba(160,205,255,.15);border-radius:18px 18px 0 0;display:flex;flex-direction:column;font:15px system-ui,sans-serif');
    var hd = el('div', 'display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid #1c2b57');
    var x = el('button', BTN, '←'); x.onclick = close; hd.appendChild(x); hd.appendChild(el('div', 'font-weight:600', 'Job chats'));
    var list = el('div', 'flex:1;overflow-y:auto;padding:10px 14px');
    p.appendChild(hd); p.appendChild(list); box.appendChild(p); document.body.appendChild(box);
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    if (r.error) { list.appendChild(el('div', 'color:#ff6b6b;padding:12px', r.error.message)); return; }
    if (!r.data || !r.data.length) { list.appendChild(el('div', 'color:#8fa3d1;padding:20px;text-align:center', 'No chats yet.')); return; }
    r.data.forEach(function (t) {
      var row = el('div', 'border:1px solid rgba(160,205,255,.15);background:#0d1530;border-radius:12px;padding:10px 12px;margin:8px 0;cursor:pointer');
      var top = el('div', 'display:flex;justify-content:space-between;gap:8px');
      top.appendChild(el('b', 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap', t.title || 'Job'));
      if (t.unread > 0) top.appendChild(el('span', 'background:#0a66ff;border-radius:999px;padding:0 8px;font-size:12px', String(t.unread)));
      row.appendChild(top);
      row.appendChild(el('div', 'font-size:13px;color:#8fa3d1', (t.role === 'owner' ? 'Applicant: ' : 'Poster: ') + (t.peer || '') + (t.blocked ? ' · blocked' : '')));
      row.appendChild(el('div', 'font-size:13px;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis', t.last || ''));
      row.onclick = function () { openChat({ tid: t.id, post: t.post_id, title: t.title, role: t.role, kind: kinds[t.post_id] || '' }); };
      list.appendChild(row);
    });
  }

  async function refreshFab() {
    try {
      var c = client(); if (!c || document.hidden) return;
      var s = await c.auth.getSession();
      if (!s.data.session) { if (fab) fab.style.display = 'none'; return; }
      var r = await c.rpc('job_inbox');
      var n = 0, has = !r.error && Array.isArray(r.data) && r.data.length > 0;
      if (has) r.data.forEach(function (t) { n += t.unread || 0; });
      if (!fab) {
        fab = el('button', BTN + ';position:fixed;left:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:9998;border-radius:999px;box-shadow:0 2px 10px rgba(0,0,0,.4)');
        fab.id = 'jc-fab'; fab.onclick = openInbox; document.body.appendChild(fab);
      }
      fab.textContent = '💬 Job chats' + (n ? ' · ' + n : '');
      fab.style.display = n > 0 && !box ? '' : 'none';
    } catch (x) {}
  }

  function inject() {
    var cards = document.querySelectorAll('.azb-cn[data-jc-post]'), changed = false;
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i], id = c.getAttribute('data-jc-post'), k = c.getAttribute('data-jc-kind');
      if (id && kinds[id] !== k) { kinds[id] = k; changed = true; }
      if (c.querySelector('[data-jc-chat]')) continue;
      var b = el('button', 'display:inline-flex;align-items:center;justify-content:center;gap:6px;flex:1;padding:10px;border-radius:12px;border:1px solid rgba(160,205,255,.15);background:#10284d;color:#8fd3ff;font:inherit;cursor:pointer');
      b.type = 'button'; b.setAttribute('data-jc-chat', '1'); b.innerHTML = '<i class="ti ti-messages"></i>Chat';
      (c.querySelector('.azb-acts') || c).appendChild(b);
    }
    if (changed) { try { var ks = Object.keys(kinds); if (ks.length > 300) kinds = {}; localStorage.setItem('jc_kinds', JSON.stringify(kinds)); } catch (x) {} }
  }
  document.addEventListener('click', async function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-jc-chat]'); if (!b) return;
    ev.preventDefault();
    var card = b.closest('[data-jc-post]'); if (!card) return;
    var pid = card.getAttribute('data-jc-post'), kind = card.getAttribute('data-jc-kind');
    var te = card.querySelector('[style*="font-size:18px"]');
    var title = te ? te.textContent : 'Chat';
    var r = await rpc('job_inbox');
    var t = !r.error && Array.isArray(r.data) ? r.data.filter(function (x) { return x.post_id === pid && x.role === 'client'; })[0] : null;
    openChat({ tid: t ? t.id : null, post: pid, title: title, role: 'client', kind: kind });
  });
  var tm; try { new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(inject, 100); }).observe(document.documentElement, { childList: true, subtree: true }); } catch (x) {}
  setTimeout(inject, 400); setTimeout(refreshFab, 1500); setInterval(refreshFab, 30000);
  document.addEventListener('click', function () { setTimeout(refreshFab, 1200); });
  (function () { var st = document.createElement('style'); st.id = 'jc-fab-css'; st.textContent = '#jc-fab{background:linear-gradient(160deg,rgba(90,200,255,.32),rgba(20,90,255,.14) 55%,rgba(130,225,255,.22))!important;border:1px solid rgba(90,205,255,.7)!important;color:#dff6ff!important;padding:7px 13px!important;font-size:10.5px!important;gap:4px!important;font-weight:600;letter-spacing:.2px;-webkit-backdrop-filter:blur(10px) saturate(160%);backdrop-filter:blur(10px) saturate(160%);text-shadow:0 0 6px rgba(0,190,255,.9);box-shadow:0 0 9px rgba(0,170,255,.55),0 0 20px rgba(0,120,255,.3),inset 0 2px 4px rgba(255,255,255,.4),inset 0 -5px 9px rgba(0,90,255,.3)!important;transition:transform .3s cubic-bezier(.34,1.8,.5,1);animation:jcJelly 3.2s ease-in-out infinite}#jc-fab:active{animation:none;transform:scale(.92,1.1)}@keyframes jcJelly{0%,100%{transform:scale(1,1)}50%{transform:scale(1.045,.955)}}@media (prefers-reduced-motion:reduce){#jc-fab{animation:none}}'; document.head.appendChild(st); })();
})();
