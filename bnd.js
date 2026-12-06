/* BND: band chat + gig booking, styled like the events chat (talks only to the bnd_* functions) */
(function () { try {
var D = document, C = null, AC = null, inb = [], tot = -1, fab = null, fb = null, OV = null;
function el(t, c, x) { var e = D.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e }
function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k) || ''; localStorage.setItem(k, v) } catch (e) { return '' } }
var NS = 'http://www.w3.org/2000/svg';
function ico(d, sz) { var s = D.createElementNS(NS, 'svg'), p = D.createElementNS(NS, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', sz || 22); s.setAttribute('height', sz || 22); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '2'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); p.setAttribute('d', d); s.appendChild(p); return s }
var P = { back: 'M15 18l-6-6 6-6', close: 'M18 6L6 18M6 6l12 12', phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z' };
var DARK = '--bg:#000;--bg2:#121212;--tx:#f5f5f5;--mu:#a8a8a8;--ln:#262626;--bub:#262626;--ac:#4cb5f9;--ok:#3ecf7a;--wa:#f5b942';
var st = D.createElement('style'); st.id = 'bnd-css'; st.textContent = [
'.azn-fab{display:none!important}',
'.azb-acts:has(.bnd-row){display:flex!important;flex-wrap:wrap!important;gap:8px!important}','.bnd-row{display:flex;gap:8px;flex:1 0 100%;margin:0}','.bnd-row .aze-b{flex:1 1 0;min-height:44px;border-radius:10px;font:600 13px system-ui,sans-serif}','.azb-acts:has(.bnd-row)>a[data-bnd="call"]{flex:1 0 100%!important;display:flex!important;align-items:center;justify-content:center;min-height:38px;border-radius:12px!important;background:#0b1a24!important;color:#7fe9ff!important;border:1.5px solid #00d5ff!important;box-shadow:0 0 10px rgba(0,213,255,.35)!important;font:700 14px system-ui,sans-serif!important;text-decoration:none!important}',
'.bnd-b[data-bnd="chat"]{border:0;color:#fff;background:linear-gradient(135deg,#6a5cff,#c13fb3)}',
'.bnd-ov{--bg:#fff;--bg2:#fafafa;--tx:#262626;--mu:#737373;--ln:#dbdbdb;--bub:#efefef;--ac:#0095f6;--rd:#ed4956;--ok:#1a9d57;--wa:#c27a00;position:fixed;inset:0;z-index:99999;display:flex;justify-content:center;background:var(--bg);color:var(--tx);font:15px/1.35 -apple-system,system-ui,"Segoe UI",sans-serif}',
'@media (min-width:860px){.bnd-ov{background:rgba(0,0,0,.55);align-items:center}.bnd-pane{height:min(92vh,780px)!important;border-radius:16px;overflow:hidden}}',
':root[data-theme="dark"] .bnd-ov{' + DARK + '}',
'@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .bnd-ov{' + DARK + '}}',
'.bnd-ov *{box-sizing:border-box}.bnd-ov button,.bnd-ov input,.bnd-ov textarea,.bnd-ov select{font-family:inherit}',
'.bnd-pane{display:flex;flex-direction:column;width:100%;max-width:520px;height:100%;min-height:0;background:var(--bg);color:var(--tx)}',
'.bnd-hd{display:flex;align-items:center;gap:10px;padding:10px 12px;padding-top:calc(10px + env(safe-area-inset-top,0px));border-bottom:1px solid var(--ln);min-height:56px;background:var(--bg);flex:none}',
'.bnd-hd h2{flex:1;margin:0;font-size:17px;font-weight:700}',
'.bnd-ttl{flex:1;min-width:0}.bnd-ttl b{display:block;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bnd-ttl small{display:block;color:var(--mu);font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
'.bnd-ib{width:40px;height:40px;flex:none;border:0;background:none;color:var(--tx);border-radius:50%;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;text-decoration:none}.bnd-ib:hover{background:var(--bub)}',
'.bnd-av{display:inline-flex;align-items:center;justify-content:center;border-radius:50%;color:#fff;font-weight:700;flex:none;overflow:hidden}',
'.bnd-ring{display:inline-flex;flex:none;border-radius:50%;padding:2px;background:linear-gradient(45deg,#f9a03f,#e1306c 55%,#833ab4)}.bnd-ring .bnd-av{border:2px solid var(--bg)}',
'.bnd-tabs{display:flex;gap:8px;padding:8px 12px;border-bottom:1px solid var(--ln);flex:none}.bnd-tabs button{flex:1;min-height:36px;padding:6px 14px;border:0;border-radius:18px;background:var(--bub);color:var(--tx);font-weight:600;font-size:13px;cursor:pointer}.bnd-tabs button.on{background:linear-gradient(135deg,#6a5cff,#c13fb3);color:#fff}',
'.bnd-strip{display:none;flex-direction:column;gap:8px;padding:8px 12px;border-bottom:1px solid var(--ln);background:var(--bg);flex:none}.bnd-strip.on{display:flex}.bnd-sr{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.bnd-sd{color:var(--mu);font-size:13px}',
'.bnd-chip{font-size:12px;font-weight:700;padding:3px 10px;border-radius:12px;background:var(--bub)}.bnd-chip.requested{background:#fff3cd;color:#7a5a00}.bnd-chip.countered{background:#d9ecff;color:#0b4a8f}.bnd-chip.confirmed,.bnd-chip.completed{background:#d6f5e3;color:#0d6b38}.bnd-chip.declined,.bnd-chip.cancelled{background:#fde0e2;color:#a3202b}',
'.bnd-code{font:700 15px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:2px;padding:6px 10px;border:2px dashed var(--ok);border-radius:10px;color:var(--ok)}',
'.bnd-act{display:flex;flex-wrap:wrap;gap:8px}.bnd-act button{min-height:38px;padding:0 14px;border:0;border-radius:10px;font-weight:700;font-size:13px;cursor:pointer;background:var(--bub);color:var(--tx)}.bnd-act .ok{background:var(--ok);color:#fff}.bnd-act .no{background:var(--rd);color:#fff}.bnd-act input{min-height:38px;width:120px;border-radius:10px;border:1px solid var(--ln);background:var(--bg);color:var(--tx);padding:0 10px;font-size:16px}',
'.bnd-body{display:flex;flex-direction:column;flex:1;min-height:0}',
'.bnd-msgs{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px 12px 6px;display:flex;flex-direction:column}',
'.bnd-sep{align-self:center;color:var(--mu);font-size:12px;margin:12px 0 8px}',
'.bnd-m{display:flex;align-items:flex-end;gap:6px;margin-top:2px;max-width:100%}.bnd-m.me{flex-direction:row-reverse}.bnd-m.sys{justify-content:center}.bnd-m.rx{margin-bottom:10px}',
'.bnd-b{position:relative;max-width:75%;padding:9px 14px;border-radius:20px;background:var(--bub);color:var(--tx);white-space:pre-wrap;word-break:break-word;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text}',
'.bnd-m.me .bnd-b{background:linear-gradient(135deg,#6a5cff,#c13fb3);color:#fff}.bnd-m.sys .bnd-b{background:none;color:var(--mu);font-size:12.5px;text-align:center;max-width:90%}',
'.bnd-react{position:absolute;bottom:-11px;right:8px;background:var(--bg);border:1px solid var(--ln);border-radius:12px;padding:0 5px;font-size:13px;line-height:20px}.bnd-m.me .bnd-react{right:auto;left:8px}',
'.bnd-st{align-self:flex-end;color:var(--mu);font-size:11.5px;margin:3px 4px 0}',
'.bnd-mini{align-self:center;color:var(--mu);font-size:12.5px;margin:6px 0;text-align:center}',
'.bnd-qr{display:flex;gap:8px;padding:6px 12px;overflow-x:auto;flex:none}.bnd-qr button{flex:0 0 auto;border:1px solid var(--ln);background:var(--bg);color:var(--tx);border-radius:18px;padding:7px 14px;cursor:pointer;font-size:13px}.bnd-qr button:hover{background:var(--bub)}',
'.bnd-id{display:none;gap:8px;padding:8px 12px;border-top:1px solid var(--ln);flex:none}',
'.bnd-comp{display:flex;align-items:flex-end;gap:8px;padding:8px 12px;padding-bottom:calc(8px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--ln);background:var(--bg);flex:none}',
'.bnd-ta{flex:1;min-width:0;resize:none;border:1px solid var(--ln);border-radius:22px;padding:10px 16px;font-size:16px;line-height:1.3;background:var(--bg);color:var(--tx);outline:none;max-height:110px}.bnd-ta:focus{border-color:var(--mu)}',
'.bnd-sendbtn{border:0;background:none;color:var(--ac);font-weight:700;font-size:15px;min-height:44px;padding:0 6px;cursor:pointer}.bnd-sendbtn:disabled{opacity:.35;cursor:default}',
'.bnd-form{flex:1;min-height:0;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:12px}',
'.bnd-form label{font-weight:600;font-size:13px;color:var(--mu)}.bnd-f{width:100%;border:1px solid var(--ln);border-radius:12px;padding:12px 14px;font-size:16px;line-height:1.3;background:var(--bg);color:var(--tx);outline:none}',
'.bnd-cta{min-height:48px;border:0;border-radius:12px;background:linear-gradient(135deg,#6a5cff,#c13fb3);color:#fff;font-weight:700;font-size:16px;cursor:pointer}.bnd-cta:disabled{opacity:.45;cursor:default}',
'.bnd-avail{display:flex;align-items:center;gap:8px;padding:10px 14px;border-radius:12px;background:var(--bg2);border:1px solid var(--ln);font-weight:600}.bnd-warn{color:var(--rd);font-size:13px;min-height:16px}',
'.bnd-note{color:var(--mu);font-size:12.5px;text-align:center;padding:6px 12px}',
'.bnd-list{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch}',
'.bnd-row{display:flex;align-items:center;gap:12px;width:100%;padding:10px 14px;border:0;background:none;color:inherit;text-align:left;cursor:pointer;font-size:15px}.bnd-row:hover{background:var(--bg2)}',
'.bnd-row .bnd-ttl small{font-size:13px}.bnd-row.un b,.bnd-row.un small{font-weight:800;color:var(--tx)}',
'.bnd-meta{color:var(--mu);font-size:12px;flex:none;text-align:right}.bnd-dot{display:inline-block;min-width:18px;height:18px;padding:0 5px;margin-top:4px;border-radius:9px;background:var(--ac);color:#fff;font:700 11px/18px system-ui,sans-serif;text-align:center}',
'.bnd-pill{display:inline-block;font-size:11px;font-weight:700;padding:1px 7px;border-radius:9px;background:var(--bub);color:var(--mu);margin-left:6px}.bnd-pill.o{background:#fde7c4;color:#8a5200}',
'.bnd-empty{text-align:center;color:var(--mu);padding:36px 24px}.bnd-empty .big{font-size:40px;margin-bottom:6px}.bnd-empty b{display:block;color:var(--tx);font-size:16px;margin-bottom:4px}',
'.bnd-fab{position:fixed;right:16px;bottom:calc(86px + env(safe-area-inset-bottom,0px));width:54px;height:54px;border:0;border-radius:50%;color:#fff;font-size:24px;cursor:pointer;z-index:9997;display:none;align-items:center;justify-content:center;background:linear-gradient(45deg,#f9a03f,#e1306c 55%,#833ab4);box-shadow:0 4px 14px rgba(0,0,0,.35)}',
'.bnd-badge{position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:#ed4956;color:#fff;font:700 11px/20px system-ui,sans-serif;text-align:center;border:2px solid #fff;display:none}',
'.bnd-toast{position:fixed;left:50%;bottom:calc(90px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:100001;background:#262626;color:#fff;padding:10px 18px;border-radius:22px;font:600 14px system-ui,sans-serif;max-width:88vw;text-align:center;box-shadow:0 4px 18px rgba(0,0,0,.4)}'
].join(''); D.head.appendChild(st);
var st2 = D.createElement('style'); st2.id = 'bnd-css2'; st2.textContent = [
'.azb-acts .bnd-row{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:8px!important;flex:1 0 100%!important;width:100%!important;margin:0!important;padding:0!important}',
'.azb-acts .bnd-row .aze-b.bnd-b{position:relative!important;display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;min-width:0!important;height:44px!important;min-height:44px!important;max-width:none!important;margin:0!important;padding:0 4px!important;box-sizing:border-box!important;border-radius:10px!important;font:600 13px/1 system-ui,sans-serif!important;white-space:nowrap!important;overflow:visible!important;letter-spacing:0!important;box-shadow:none!important;text-shadow:none!important;background:#fff!important;color:#262626!important;border:1px solid #dbdbdb!important}',
'.azb-acts .bnd-row .aze-b.bnd-b[data-bnd="chat"]{background:linear-gradient(135deg,#6a5cff,#c13fb3)!important;color:#fff!important;border:0!important}',
'.azb-acts:has(.bnd-row)>a[data-bnd="call"]{flex:1 0 100%!important;width:100%!important;height:38px!important;min-height:38px!important;margin:0!important;padding:0!important;box-sizing:border-box!important;border-radius:12px!important}'
].join(''); D.head.appendChild(st2);
var st3 = D.createElement('style'); st3.id = 'bnd-css3'; st3.textContent = [
'html body .azb-acts:has(.bnd-row){display:flex!important;flex-wrap:wrap!important;gap:8px!important;position:static!important;height:auto!important;overflow:visible!important;margin-top:12px!important}',
'html body .azb-acts:has(.bnd-row)>*:not(.bnd-row):not([data-bnd="call"]){display:none!important}',
'html body .azb-acts:has(.bnd-row)>a[data-bnd="call"]{display:flex!important;align-items:center!important;justify-content:center!important;flex:1 0 100%!important;width:100%!important;height:38px!important;min-height:38px!important;margin:0!important;padding:0!important;box-sizing:border-box!important;border-radius:12px!important;background:#0b1a24!important;color:#7fe9ff!important;border:1.5px solid #00d5ff!important;box-shadow:0 0 10px rgba(0,213,255,.35)!important;font:700 14px/1 system-ui,sans-serif!important;text-decoration:none!important;cursor:pointer}'
].join(''); D.head.appendChild(st3);
var st4 = D.createElement('style'); st4.id = 'bnd-css4'; st4.textContent = 'html body #azb-ibx-btn{display:none!important}'; D.head.appendChild(st4);

var st5 = D.createElement('style'); st5.id = 'bnd-css5'; st5.textContent = [
'.bnd-ov.bnd-ov.bnd-ov.bnd-ov{--bg:#06101d;--bg2:#0a1c33;--tx:#e8f6ff;--mu:#7fa8c4;--ln:#123a63;--bub:#0e2742;--ac:#19e3ff;--rd:#ff4d6d;--ok:#19e3a0;--wa:#f5b942}',
'@media (min-width:860px){.bnd-ov.bnd-ov.bnd-ov.bnd-ov{background:rgba(0,8,20,.7)}}',
'.bnd-ov .bnd-m.me .bnd-b,.bnd-ov .bnd-tabs button.on,.bnd-ov .bnd-cta,.azb-acts .bnd-row .aze-b.bnd-b[data-bnd="chat"]{background:linear-gradient(135deg,#00c8ff,#1f5cff)!important;color:#fff!important}',
'.bnd-ring{background:linear-gradient(45deg,#19e3ff,#1f5cff 55%,#0a2a6b)!important}',
'.bnd-ov .bnd-av{background:linear-gradient(135deg,#0a3d91,#1e90ff)!important}',
'.bnd-fab{background:#071a2e!important;border:2px solid #00d5ff!important;color:#7fe9ff!important;box-shadow:0 0 16px rgba(0,213,255,.55)!important}',
'.bnd-badge{background:#00d5ff!important;color:#00121a!important;border-color:#071a2e!important}',
'.bnd-ov .bnd-dot{background:#00d5ff;color:#00121a}',
'.bnd-ov .bnd-code{color:#19e3ff;border-color:#19e3ff}',
'.bnd-toast{background:#071a2e!important;border:1px solid #00d5ff;color:#e8f6ff!important}',
'.bnd-pop{position:fixed;top:calc(10px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);width:min(92vw,420px);z-index:100002;display:flex;align-items:center;gap:10px;padding:10px 14px;background:#071a2e;color:#e8f6ff;border:1.5px solid #00d5ff;border-radius:16px;box-shadow:0 0 18px rgba(0,213,255,.5);text-align:left;cursor:pointer;font:14px system-ui,sans-serif;animation:bndpop .25s ease-out}',
'.bnd-ptx{flex:1;min-width:0}.bnd-ptx b,.bnd-ptx span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bnd-ptx span{color:#7fe9ff;font-size:13px}',
'@keyframes bndpop{from{opacity:0;transform:translate(-50%,-14px)}to{opacity:1;transform:translate(-50%,0)}}'
].join(''); D.head.appendChild(st5);
var stAz = D.createElement('style'); stAz.id = 'bnd-aze'; stAz.textContent = '.azb-acts .bnd-row .aze-b.bnd-b[data-aze="chat"]{background:linear-gradient(135deg,#00c8ff,#1f5cff)!important;color:#fff!important;border:0!important}'; D.head.appendChild(stAz);
var stC = D.createElement('style'); stC.id = 'bnd-circle'; stC.textContent = '.aze-n{min-width:20px!important;height:20px!important;padding:0 4px!important;border-radius:999px!important;line-height:20px!important;font-size:11px!important;box-shadow:0 0 0 2px #071a2e!important}.bnd-fab{display:none!important}'; D.head.appendChild(stC);
var stP = D.createElement('style'); stP.id = 'bnd-prof'; stP.textContent = '.bnd-pf{position:fixed;inset:0;z-index:99999;background:rgba(3,10,20,.82);display:flex;align-items:center;justify-content:center;padding:20px}.bnd-pf>div{background:#071a2e;border:1px solid #00d5ff;border-radius:18px;padding:22px;max-width:320px;width:100%;text-align:center;color:#e8f6ff;box-shadow:0 0 24px rgba(0,213,255,.35)}.bnd-pf .pp{width:120px;height:120px;border-radius:50%;margin:0 auto 12px;overflow:hidden;background:#0d2a44;display:flex;align-items:center;justify-content:center;font-size:44px;border:2px solid #00d5ff}.bnd-pf .pp img{width:100%;height:100%;object-fit:cover}.bnd-pf b{display:block;font-size:18px;margin-bottom:14px}.bnd-pf button{border:0;border-radius:12px;min-height:40px;padding:0 22px;font-weight:700;background:linear-gradient(135deg,#00c8ff,#1f5cff);color:#fff;cursor:pointer}'; D.head.appendChild(stP);
D.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('button.av[data-act="prof"]'); if (!b) return;
  e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
  var nm = b.getAttribute('data-v') || '', im = b.querySelector('img'), ov = D.createElement('div'), card = D.createElement('div'), pp = D.createElement('div'), nb = D.createElement('b'), cl = D.createElement('button');
  ov.className = 'bnd-pf'; pp.className = 'pp';
  if (im && im.src) { var i2 = D.createElement('img'); i2.src = im.src; i2.alt = ''; pp.appendChild(i2) } else { pp.textContent = (nm.charAt(0) || '?').toUpperCase() }
  nb.textContent = nm; cl.type = 'button'; cl.textContent = 'Close';
  cl.onclick = function () { ov.remove() }; ov.onclick = function (ev) { if (ev.target === ov) ov.remove() };
  card.appendChild(pp); card.appendChild(nb); card.appendChild(cl); ov.appendChild(card); D.body.appendChild(ov);
}, true);
var AVC = ['#e1306c', '#6a5cff', '#f9a03f', '#1a9d57', '#0095f6', '#c13fb3'];
function av(name, sz) { var n = String(name || '?').trim(), i = 0, k; for (k = 0; k < n.length; k++) i += n.charCodeAt(k); var a = el('span', 'bnd-av', (n.charAt(0) || '?').toUpperCase()); a.style.cssText = 'width:' + sz + 'px;height:' + sz + 'px;font-size:' + Math.round(sz * .42) + 'px;background:' + AVC[i % AVC.length]; return a }
function ring(name, sz) { var r = el('span', 'bnd-ring'); r.appendChild(av(name, sz)); return r }
function ib(path, label, fn) { var b = el('button', 'bnd-ib'); b.type = 'button'; b.title = label; b.setAttribute('aria-label', label); b.appendChild(ico(path)); b.onclick = fn; return b }
function client() { if (C) return C; for (var k in window) { try { var o = window[k]; if (o && typeof o === 'object' && typeof o.rpc === 'function' && o.auth && typeof o.auth.getSession === 'function') { C = o; return C } } catch (e) {} } return null }
async function call(fn, args) { var c = client(); if (!c) return { error: { message: 'App is not ready. Reload the page.' } }; try { var s = await c.auth.getSession(); if (!s.data.session && c.auth.signInAnonymously) await c.auth.signInAnonymously() } catch (e) {} try { return await c.rpc(fn, args || {}) } catch (e) { return { error: { message: 'No connection' } } } }
async function rpc(fn, args) {
  var r = await call(fn, args);
  if (r && r.error && /log in to your account/i.test(r.error.message || '')) {
    var n = ls('bnd_name'), p = ls('bnd_phone');
    var id = await whoIs(n, p); if (id) { var h = await call('evx_hello', { p_name: id.n, p_phone: id.p }); if (!h.error) { ls('bnd_name', id.n); ls('bnd_phone', id.p); r = await call(fn, args) } }
  }
  return r;
}
async function whoIs(n, p) {
  var dig = function (x) { return String(x || '').replace(/\D/g, '') };
  try { var ac = JSON.parse(localStorage.getItem('acct') || 'null'); if (ac && dig(ac.phone).length >= 9) return { n: String(ac.name || n || 'Client'), p: String(ac.phone) } } catch (e) {}
  if (n && dig(p).length >= 9) return { n: n, p: p };
  var nm = n || '', ph = p || '';
  try {
    var c = client(), u = c && await c.auth.getUser(), usr = u && u.data && u.data.user;
    if (usr) {
      var m = /^(\d{9,15})@phone\.azmari-bet\.app$/i.exec(usr.email || ''); if (m && dig(ph).length < 9) ph = m[1];
      var md = usr.user_metadata || {}; nm = nm || md.name || md.full_name || '';
    }
  } catch (e) {}
  if (dig(ph).length < 9 || !nm) {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!/acc|user|phone|name|azmari|evx|profile/i.test(k) || /^sb-|token/i.test(k)) continue;
        var v = localStorage.getItem(k) || '', o = null; try { o = JSON.parse(v) } catch (e) {}
        if (o && typeof o === 'object') {
          var pp = o.phone || o.tel || o.mobile, nn = o.name || o.fullName || o.full_name || o.username;
          if (dig(ph).length < 9 && dig(pp).length >= 9) ph = String(pp);
          if (!nm && nn) nm = String(nn);
        } else if (dig(ph).length < 9 && /^\+?[\d\s-]{9,15}$/.test(v)) ph = v;
      }
    } catch (e) {}
  }
  if (dig(ph).length < 9) return null;
  return { n: nm || 'Client', p: ph };
}
function ding() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var o = AC.createOscillator(), g = AC.createGain(), n = AC.currentTime; o.type = 'sine'; o.frequency.value = 880; g.gain.setValueAtTime(.0001, n); g.gain.exponentialRampToValueAtTime(.25, n + .02); g.gain.exponentialRampToValueAtTime(.0001, n + .4); o.connect(g); g.connect(AC.destination); o.start(); o.stop(n + .42) } catch (e) {} }
function hm(s) { try { return new Date(s).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) } catch (e) { return '' } }
function dayKey(s) { var d = new Date(s); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate() }
function dlab(s) { var d = new Date(s), n = new Date(), y = new Date(Date.now() - 864e5); if (dayKey(d) === dayKey(n)) return 'Today'; if (dayKey(d) === dayKey(y)) return 'Yesterday'; try { return d.toLocaleDateString([], { day: 'numeric', month: 'short' }) } catch (e) { return '' } }
function tmShort(s) { try { return dayKey(s) === dayKey(new Date()) ? hm(s) : dlab(s) } catch (e) { return '' } }
function toast(m) { var t = el('div', 'bnd-toast', m); D.body.appendChild(t); setTimeout(function () { t.remove() }, 3200) }
function money(n) { return n == null ? '' : Number(n).toLocaleString() + ' ETB' }
function dial(p) { var d = String(p || '').replace(/\D/g, '').slice(-9); return d.length === 9 ? '+251' + d : '' }
function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') }
function shell() {
  if (OV) OV.close();
  var o = el('div', 'bnd-ov'), pn = el('div', 'bnd-pane'); o.appendChild(pn); D.body.appendChild(o);
  var w = { o: o, pn: pn, timers: [], close: function () { w.timers.forEach(clearInterval); o.remove(); if (OV === w) OV = null } };
  o.addEventListener('mousedown', function (e) { if (e.target === o && window.innerWidth >= 860) w.close() });
  OV = w; return w;
}
D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && OV) OV.close() });

var LABEL_C = { requested: 'Waiting for the band', countered: 'Counter-offer', confirmed: 'Confirmed', declined: 'Declined', cancelled: 'Cancelled', completed: 'Completed' };
var LABEL_O = { requested: 'New request', countered: 'Waiting for the client', confirmed: 'Confirmed', declined: 'Declined', cancelled: 'Cancelled', completed: 'Completed' };
var QR_C = ['Are you free on ', 'What is your price?', 'Do you play weddings?', 'Can you send a video?'];
var QR_O = ['Yes, we are available.', 'Please send the date and place.', 'The price depends on the date.', 'Thank you!'];

async function openChat(o) {
  var w = shell(), S = { bid: o.bid || null, tid: o.tid || null, role: null, booked: [], open: true, cnt: -1, gid: null, tab: o.tab === 'book' ? 'book' : 'chat', phone: o.phone || '', name: o.title || 'Band', lt: 0, lid: 0, err: 0, qrDone: false };
  var back = o.fromInbox ? function () { openInbox() } : w.close;
  var hd = el('div', 'bnd-hd'), avBox = el('span'), ttl = el('div', 'bnd-ttl'), tb = el('b', null, S.name), ts = el('small', null, 'Band'), callBtn = el('a', 'bnd-ib');
  callBtn.appendChild(ico(P.phone)); callBtn.style.display = 'none'; callBtn.title = 'Call'; callBtn.setAttribute('aria-label', 'Call');
  ttl.appendChild(tb); ttl.appendChild(ts); hd.appendChild(ib(P.back, 'Back', back)); hd.appendChild(avBox); hd.appendChild(ttl); hd.appendChild(callBtn);
  function head(name, sub, phone) {
    tb.textContent = name; ts.textContent = sub; avBox.textContent = ''; avBox.appendChild(ring(name, 34));
    var dg = dial(phone); if (dg) { callBtn.href = 'tel:' + dg; callBtn.style.display = 'inline-flex' }
  }
  head(S.name, 'Band', S.phone);

  var tabs = el('div', 'bnd-tabs'), tc = el('button', null, '\uD83D\uDCAC Chat'), tg = el('button', null, '\uD83C\uDFA4 Book a gig');
  tabs.appendChild(tc); tabs.appendChild(tg);
  var strip = el('div', 'bnd-strip'), msgs = el('div', 'bnd-msgs'), qr = el('div', 'bnd-qr'), idb = el('div', 'bnd-id'), comp = el('div', 'bnd-comp'), form = el('div', 'bnd-form');
  var chatBody = el('div', 'bnd-body'); chatBody.appendChild(msgs); chatBody.appendChild(qr); chatBody.appendChild(idb); chatBody.appendChild(comp);
  w.pn.appendChild(hd); w.pn.appendChild(tabs); w.pn.appendChild(strip); w.pn.appendChild(chatBody); w.pn.appendChild(form);

  var nm = el('input', 'bnd-f'), ph = el('input', 'bnd-f'); nm.placeholder = 'Your name'; ph.placeholder = 'Your phone 09...'; ph.type = 'tel'; nm.value = ls('bnd_name'); ph.value = ls('bnd_phone');
  nm.oninput = function () { ls('bnd_name', nm.value.trim()) }; ph.oninput = function () { ls('bnd_phone', ph.value.trim()) }; idb.appendChild(nm); idb.appendChild(ph);
  var ta = el('textarea', 'bnd-ta'), sd = el('button', 'bnd-sendbtn', 'Send'); ta.rows = 1; ta.placeholder = 'Message...'; sd.type = 'button'; sd.disabled = true;
  comp.appendChild(ta); comp.appendChild(sd);
  ta.oninput = function () { sd.disabled = !ta.value.trim(); ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 110) + 'px' };
  function fail(e) { var m = (e && e.message) || 'Not sent'; if (/log in to your account/i.test(m)) { idb.style.display = 'flex'; m = 'Enter your name and phone first' } toast(m) }

  function setTab(t) {
    S.tab = t; var b = t === 'book';
    tc.className = b ? '' : 'on'; tg.className = b ? 'on' : ''; chatBody.style.display = b ? 'none' : 'flex'; form.style.display = b ? 'flex' : 'none';
    strip.style.display = ''; if (b) checkDate();
  }
  tc.onclick = function () { setTab('chat') }; tg.onclick = function () { setTab('book') };

  /* gig form */
  var avail = el('div', 'bnd-avail'), fd = el('input', 'bnd-f'), ft = el('input', 'bnd-f'), fp = el('input', 'bnd-f'), fy = el('select', 'bnd-f'), fm = el('input', 'bnd-f'), fn = el('textarea', 'bnd-f');
  fd.type = 'date'; fd.min = today(); ft.type = 'time'; fp.placeholder = 'Where is the event?'; fm.type = 'number'; fm.min = '0'; fm.inputMode = 'numeric'; fm.placeholder = 'Optional'; fn.rows = 3; fn.placeholder = 'Notes (optional)';
  ['Wedding', 'Party', 'Corporate', 'Concert', 'Other'].forEach(function (t) { var op = el('option', null, t); op.value = t; fy.appendChild(op) });
  function fld(l, i) { form.appendChild(el('label', null, l)); form.appendChild(i) }
  form.appendChild(avail); fld('Event date', fd); fld('Start time', ft); fld('Place', fp); fld('Type of event', fy); fld('Your offer (ETB)', fm); fld('Notes', fn);
  var warn = el('div', 'bnd-warn'), go = el('button', 'bnd-cta', 'Send gig request'); go.type = 'button'; form.appendChild(warn); form.appendChild(go);
  form.appendChild(el('div', 'bnd-note', 'The band can accept, decline or send you a counter-offer.'));
  function paintAvail() { avail.textContent = S.open ? (S.booked.length ? '\uD83D\uDCC5 Booked: ' + S.booked.slice(0, 6).join(', ') : '\u2705 No confirmed dates yet') : '\u26D4 This band is not taking requests right now'; go.style.display = S.open ? '' : 'none' }
  function checkDate() { paintAvail(); var bad = fd.value && S.booked.indexOf(fd.value) >= 0; warn.textContent = bad ? 'The band is already booked on that date.' : ''; go.disabled = !!bad }
  fd.onchange = fd.oninput = checkDate;
  go.onclick = async function () {
    if (!fd.value) { toast('Choose the event date'); return } if (!fp.value.trim()) { toast('Write the place'); return }
    go.disabled = true;
    var r = await rpc('bnd_send', { p_band: S.bid, p_thread: S.tid, p_kind: 'gig', p_body: null, p_date: fd.value, p_time: ft.value || null, p_place: fp.value.trim(), p_type: fy.value, p_price: fm.value ? parseInt(fm.value, 10) : null, p_note: fn.value.trim() || null });
    go.disabled = false; if (r.error) { fail(r.error); return }
    if (r.data && r.data.thread) S.tid = r.data.thread;
    toast('Request sent'); fp.value = ''; fn.value = ''; fm.value = ''; setTab('chat'); load();
  };

  /* messages */
  async function sendText() {
    var b = ta.value.trim(); if (!b) return; sd.disabled = true; ta.value = ''; ta.style.height = 'auto';
    var tmp = el('div', 'bnd-m me'), tbb = el('div', 'bnd-b', b); tbb.style.opacity = '.6'; tmp.appendChild(tbb); msgs.appendChild(tmp); msgs.scrollTop = msgs.scrollHeight;
    var r = await rpc('bnd_send', { p_band: S.bid, p_thread: S.tid, p_kind: 'text', p_body: b, p_date: null, p_time: null, p_place: null, p_type: null, p_price: null, p_note: null });
    if (r.error) { tmp.remove(); ta.value = b; sd.disabled = false; fail(r.error); return }
    if (r.data && r.data.thread) S.tid = r.data.thread; tmp.remove(); load();
  }
  sd.onclick = sendText; ta.onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendText() } };
  async function react(id) { var r = await rpc('bnd_react', { p_message: id, p_emoji: '\u2764\uFE0F' }); if (r.error) { toast(r.error.message || 'Failed'); return } load() }
  async function act(gid, action, price) {
    var r = await rpc('bnd_gig_decide', { p_gig: gid, p_action: action, p_price: price == null ? null : price });
    if (r.error) { toast(r.error.message || 'Failed'); return } load();
  }
  function paintQR(L) {
    var mine = 0; L.forEach(function (m) { if (m.mine && m.kind === 'text') mine++ });
    qr.textContent = ''; if (mine >= 2 || !S.role) { qr.style.display = 'none'; return } qr.style.display = 'flex';
    (S.role === 'owner' ? QR_O : QR_C).forEach(function (t) { var b = el('button', null, t); b.type = 'button'; b.onclick = function () { ta.value = t; ta.oninput(); ta.focus() }; qr.appendChild(b) });
  }
  function paintStrip(L) {
    var g = null; L.forEach(function (m) { if (m.gig && (m.gig.status === 'requested' || m.gig.status === 'countered' || m.gig.status === 'confirmed')) g = m.gig });
    S.gid = g ? g.id : null; strip.textContent = ''; strip.className = 'bnd-strip' + (g ? ' on' : ''); if (!g) return;
    var owner = S.role === 'owner', top = el('div', 'bnd-sr');
    top.appendChild(el('span', 'bnd-chip ' + g.status, (owner ? LABEL_O : LABEL_C)[g.status]));
    if (g.status === 'confirmed' && g.code) top.appendChild(el('div', 'bnd-code', g.code));
    var price = g.status === 'countered' ? 'Offer ' + (money(g.offer) || '-') + ' \u2192 Counter ' + money(g.counter) : (g.status === 'confirmed' && g.counter != null ? money(g.counter) : money(g.offer));
    top.appendChild(el('span', 'bnd-sd', g.date + (g.time ? ' ' + g.time : '') + ' \u00B7 ' + g.place + (g.type ? ' \u00B7 ' + g.type : '') + (price ? ' \u00B7 ' + price : '')));
    strip.appendChild(top);
    var a = el('div', 'bnd-act');
    function b(cls, txt, fn) { var e = el('button', cls, txt); e.type = 'button'; e.onclick = fn; a.appendChild(e) }
    if (owner && g.status === 'requested') {
      b('ok', 'Accept', function () { act(g.id, 'accept') });
      b('', 'Counter', function () {
        a.textContent = ''; var pi = el('input'); pi.type = 'number'; pi.inputMode = 'numeric'; pi.placeholder = 'Your price'; a.appendChild(pi);
        b('ok', 'Send', function () { if (!pi.value) { toast('Enter your price'); return } act(g.id, 'counter', parseInt(pi.value, 10)) }); b('', 'Back', load);
      });
      b('no', 'Decline', function () { act(g.id, 'decline') });
    } else if (owner && g.status === 'countered') { b('no', 'Decline', function () { act(g.id, 'decline') }) }
    else if (owner && g.status === 'confirmed') { if (g.date <= today()) b('ok', 'Mark completed', function () { act(g.id, 'complete') }); b('no', 'Cancel gig', function () { act(g.id, 'cancel') }) }
    else if (!owner && g.status === 'countered') { b('ok', 'Accept counter', function () { act(g.id, 'accept_counter') }); b('no', 'Cancel', function () { act(g.id, 'cancel') }) }
    else if (!owner) { b('no', 'Cancel request', function () { act(g.id, 'cancel') }) }
    if (a.childNodes.length) strip.appendChild(a);
  }
  function paintMsgs(L) {
    var sig = JSON.stringify(L.map(function (m) { return [m.id, !!m.seen, !!m.delivered, m.reaction, m.gig && m.gig.status, m.gig && m.gig.counter] })) + S.gid;
    if (msgs._sig === sig) return; var near = !msgs._sig || msgs.scrollHeight - msgs.scrollTop - msgs.clientHeight < 80; msgs._sig = sig; msgs.textContent = '';
    if (!L.length) { var em = el('div', 'bnd-empty'); em.appendChild(el('div', 'big', '\uD83C\uDFB8')); em.appendChild(el('b', null, 'No messages yet')); em.appendChild(el('div', null, 'Say hello, or tap Book a gig to send a request.')); msgs.appendChild(em) }
    var lastMine = -1, i; for (i = L.length - 1; i >= 0; i--) { if (L[i].mine && L[i].kind === 'text') { lastMine = i; break } }
    var prevAt = 0;
    L.forEach(function (m, idx) {
      var at = new Date(m.at).getTime();
      if (!prevAt || at - prevAt > 36e5 || dayKey(at) !== dayKey(prevAt)) msgs.appendChild(el('div', 'bnd-sep', dlab(m.at) + ' ' + hm(m.at)));
      prevAt = at;
      if (m.kind === 'system') { var sy = el('div', 'bnd-m sys'); sy.appendChild(el('div', 'bnd-b', m.body)); msgs.appendChild(sy); return }
      if (m.kind === 'gig' && m.gig) { var g = m.gig; msgs.appendChild(el('div', 'bnd-mini', '\uD83C\uDFA4 Gig request \u00B7 ' + g.date + (g.offer != null ? ' \u00B7 ' + money(g.offer) : '') + (g.id === S.gid ? '' : ' \u00B7 ' + (LABEL_C[g.status] || g.status)))); return }
      var w2 = el('div', 'bnd-m ' + (m.mine ? 'me' : 'them') + (m.reaction ? ' rx' : '')), bb = el('div', 'bnd-b', m.body || '');
      if (m.reaction) bb.appendChild(el('span', 'bnd-react', m.reaction));
      bb.onclick = function () { var n = Date.now(); if (S.lid === m.id && n - S.lt < 350) react(m.id); S.lt = n; S.lid = m.id };
      w2.appendChild(bb); msgs.appendChild(w2);
      if (idx === lastMine) msgs.appendChild(el('div', 'bnd-st', m.seen ? 'Seen' : (m.delivered ? 'Delivered' : 'Sent')));
    });
    if (near) msgs.scrollTop = msgs.scrollHeight;
  }
  async function load() {
    if (!S.tid && S.bid) { var ri = await rpc('bnd_inbox'); if (!ri.error && Array.isArray(ri.data)) ri.data.forEach(function (t) { if (t.band_key === S.bid) S.tid = t.id }) }
    if (!S.tid) { paintMsgs([]); return }
    var r = await rpc('bnd_thread', { p_thread: S.tid });
    if (r.error || !r.data) { if (r.error && !S.err) { S.err = 1; msgs._sig = ''; msgs.textContent = ''; msgs.appendChild(el('div', 'bnd-empty', r.error.message || 'Could not load the chat')); if (/log in to your account/i.test(r.error.message || '')) idb.style.display = 'flex' } return }
    S.err = 0; var d = r.data; S.role = d.role; S.bid = d.thread.band_key; S.booked = d.band.booked_dates || []; S.open = d.band.open;
    if (d.role === 'owner') { head(d.thread.client_name || 'Client', d.thread.title + ' \u00B7 Client', d.thread.client_phone); tabs.style.display = 'none'; if (S.tab === 'book') setTab('chat') }
    else { head(d.thread.title, 'Band \u00B7 Private chat', S.phone); tabs.style.display = '' }
    var L = d.messages || [], c = 0; L.forEach(function (m) { if (!m.mine && m.sender !== 'system') c++ });
    if (S.cnt >= 0 && c > S.cnt) ding(); S.cnt = c; paintStrip(L); paintMsgs(L); paintQR(L); paintAvail(); pollInbox();
  }
  if (!S.tid && S.bid) {
    var rb = await rpc('bnd_band', { p_band: S.bid });
    if (rb.error) { toast(rb.error.message || 'Band not found'); w.close(); return }
    if (rb.data.is_owner) { toast('This is your band. Your chats are in this inbox.'); openInbox(); return }
    S.booked = rb.data.booked_dates || []; S.open = rb.data.open; S.name = rb.data.name + (rb.data.gold ? ' \u2B50' : ''); head(S.name, 'Band \u00B7 Private chat', S.phone);
  }
  setTab(S.tab); paintAvail(); load(); w.timers.push(setInterval(load, 4000));
}

async function openInbox() {
  var w = shell(), hd = el('div', 'bnd-hd'), list = el('div', 'bnd-list');
  hd.appendChild(el('h2', null, 'Band messages')); hd.appendChild(ib(P.close, 'Close', w.close)); w.pn.appendChild(hd); w.pn.appendChild(list);
  async function paint() {
    var r = await rpc('bnd_inbox'); if (r.error) { list.textContent = ''; list.appendChild(el('div', 'bnd-empty', r.error.message || 'Could not load')); return }
    var L = r.data || []; list.textContent = '';
    if (!L.length) { var em = el('div', 'bnd-empty'); em.appendChild(el('div', 'big', '\uD83C\uDFB8')); em.appendChild(el('b', null, 'No messages yet')); em.appendChild(el('div', null, 'Chats with bands and clients appear here.')); list.appendChild(em); return }
    L.forEach(function (t) {
      var owner = t.role === 'owner', name = owner ? (t.peer || 'Client') : t.title, c = el('button', 'bnd-row' + (t.unread > 0 ? ' un' : '')), tt = el('div', 'bnd-ttl'), b = el('b', null, name), sm = el('small', null, (owner ? t.title + ' \u00B7 ' : '') + (t.last || ''));
      c.type = 'button'; b.appendChild(el('span', 'bnd-pill' + (owner ? ' o' : ''), owner ? 'Your band' : 'Band')); if (t.pending > 0) b.appendChild(el('span', 'bnd-pill o', '\u23F3 ' + t.pending));
      tt.appendChild(b); tt.appendChild(sm); c.appendChild(ring(name, 46)); c.appendChild(tt);
      var mt = el('div', 'bnd-meta'); mt.appendChild(el('div', null, tmShort(t.at))); if (t.unread > 0) mt.appendChild(el('span', 'bnd-dot', t.unread)); c.appendChild(mt);
      c.onclick = function () { openChat({ tid: t.id, bid: t.band_key, title: t.title, fromInbox: true }) }; list.appendChild(c);
    });
  }
  paint(); w.timers.push(setInterval(paint, 5000));
}

async function openGroup(o) {
  var w = shell(), S = { bid: o.bid, name: o.title || 'Band', owner: false, cnt: -1, err: 0 };
  var hd = el('div', 'bnd-hd'), avBox = el('span'), ttl = el('div', 'bnd-ttl'), tb = el('b', null, S.name), ts = el('small', null, 'Group room \u00B7 public to this band');
  ttl.appendChild(tb); ttl.appendChild(ts); avBox.appendChild(ring(S.name, 34));
  hd.appendChild(ib(P.back, 'Back', w.close)); hd.appendChild(avBox); hd.appendChild(ttl);
  var note = el('div', 'bnd-note', 'Group room: everyone who opens this band can read these messages. Private chats are separate.');
  var msgs = el('div', 'bnd-msgs'), comp = el('div', 'bnd-comp'), body = el('div', 'bnd-body'), ta = el('textarea', 'bnd-ta'), sd = el('button', 'bnd-sendbtn', 'Send');
  ta.rows = 1; ta.placeholder = 'Message...'; sd.type = 'button'; sd.disabled = true; comp.appendChild(ta); comp.appendChild(sd);
  body.appendChild(msgs); body.appendChild(comp); w.pn.appendChild(hd); w.pn.appendChild(note); w.pn.appendChild(body);
  ta.oninput = function () { sd.disabled = !ta.value.trim(); ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 110) + 'px' };
  function paint(L) {
    var sig = L.map(function (m) { return m.id }).join(',') + '|' + S.owner;
    if (msgs._sig === sig) return;
    var near = !msgs._sig || msgs.scrollHeight - msgs.scrollTop - msgs.clientHeight < 80; msgs._sig = sig; msgs.textContent = '';
    if (!L.length) { var em = el('div', 'bnd-empty'); em.appendChild(el('div', 'big', '\uD83D\uDC65')); em.appendChild(el('b', null, 'Be the first to say something.')); msgs.appendChild(em) }
    var prev = 0;
    L.forEach(function (m) {
      var at = new Date(m.at).getTime();
      if (!prev || at - prev > 36e5 || dayKey(at) !== dayKey(prev)) msgs.appendChild(el('div', 'bnd-sep', dlab(m.at) + ' ' + hm(m.at)));
      prev = at;
      var row = el('div', 'bnd-m ' + (m.mine ? 'me' : 'them')), bb = el('div', 'bnd-b');
      if (!m.mine) { var nm = el('div', null, (m.name || 'Guest') + (m.is_owner ? ' \u00B7 Band' : '')); nm.style.cssText = 'font-size:11px;font-weight:700;opacity:.7;margin-bottom:2px'; bb.appendChild(nm) }
      bb.appendChild(D.createTextNode(m.body || '')); row.appendChild(bb);
      if (m.mine || S.owner) {
        var dl = el('button', 'bnd-st', 'Delete'); dl.type = 'button'; dl.style.cssText = 'border:0;background:none;cursor:pointer;margin:0';
        dl.onclick = async function () { if (!window.confirm('Delete this message?')) return; var d = await rpc('bnd_group_delete', { p_id: m.id }); if (d.error) toast(d.error.message || 'Failed'); load() };
        row.appendChild(dl);
      }
      msgs.appendChild(row);
    });
    if (near) msgs.scrollTop = msgs.scrollHeight;
  }
  async function load() {
    var r = await rpc('bnd_group_list', { p_band: S.bid, p_limit: 150 });
    if (r.error || !Array.isArray(r.data)) { if (!S.err) { S.err = 1; msgs._sig = ''; msgs.textContent = ''; msgs.appendChild(el('div', 'bnd-empty', (r.error && r.error.message) || 'Could not load the group')) } return }
    S.err = 0; var c = 0; r.data.forEach(function (m) { if (!m.mine) c++ }); if (S.cnt >= 0 && c > S.cnt) ding(); S.cnt = c; paint(r.data);
  }
  async function send() {
    var b = ta.value.trim(); if (!b) return; sd.disabled = true; ta.value = ''; ta.style.height = 'auto';
    var tmp = el('div', 'bnd-m me'), tbb = el('div', 'bnd-b', b); tbb.style.opacity = '.6'; tmp.appendChild(tbb); msgs.appendChild(tmp); msgs.scrollTop = msgs.scrollHeight;
    var r = await rpc('bnd_group_send', { p_band: S.bid, p_body: b });
    tmp.remove(); if (r.error) { ta.value = b; sd.disabled = false; toast(r.error.message || 'Not sent'); return } load();
  }
  sd.onclick = send; ta.onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } };
  var rb = await rpc('bnd_band', { p_band: S.bid });
  if (rb.error) { toast(rb.error.message || 'Band not found'); w.close(); return }
  S.owner = !!rb.data.is_owner; S.name = rb.data.name || S.name; tb.textContent = S.name; avBox.textContent = ''; avBox.appendChild(ring(S.name, 34));
  if (S.owner) ts.textContent = 'Group room \u00B7 you moderate';
  load(); w.timers.push(setInterval(load, 4000));
}

fab = el('button', 'bnd-fab', '\uD83C\uDFB8'); fab.type = 'button'; fab.setAttribute('aria-label', 'Band messages'); fb = el('i', 'bnd-badge', '0'); fab.appendChild(fb); fab.onclick = openInbox; D.body.appendChild(fab);
function isMob() { return !!window.Capacitor || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform)) }
function callGo(n) {
  if (!n) { toast('No phone number for this band'); return }
  if (!isMob()) { try { navigator.clipboard.writeText(n) } catch (e) {} toast('Dial ' + n + ' (number copied)'); return }
  var a = D.createElement('a'); a.href = 'tel:' + n; a.style.display = 'none'; D.body.appendChild(a); a.click(); setTimeout(function () { a.remove() }, 600);
}
function tidy() {
  D.querySelectorAll('.bnd-row').forEach(function (r) {
    var c = r.parentNode, i = 0; while (c && i < 8 && !c.querySelector('.azb-name')) { c = c.parentNode; i++ }
    if (!c) return;
    c.querySelectorAll('.azc-row,.azn-b,.azb-xbk,.azb-xch,.azb-xcl').forEach(function (x) { x.style.setProperty('display', 'none', 'important') });
  });
}
function hideOld() {
  try {
    D.querySelectorAll('#azb-ibx-btn,button,a,[role="button"],div,span').forEach(function (x) {
      if (x.children.length > 3 || x.getAttribute('data-bnd-hid')) return;
      var t = (x.textContent || '').replace(/[^a-z ]/gi, '').trim().toLowerCase();
      if (t === 'my booking inbox' || x.id === 'azb-ibx-btn') {
        var h = x.closest('button,a,[role="button"]') || x; h.style.setProperty('display', 'none', 'important'); x.setAttribute('data-bnd-hid', '1');
      }
    });
  } catch (e) {}
}
var SYN = '';
async function syncProfile() {
  try {
    var a = JSON.parse(ls('acct') || 'null'); if (!a || !a.name) return;
    var pic = a.pic && String(a.pic).length < 20000 ? String(a.pic) : null, sig = a.name + '|' + (pic ? pic.length : 0);
    if (SYN === sig || ls('bnd_sync_sig') === sig) return;
    var r = await call('bnd_sync_profile', { p_name: a.name, p_pic: pic });
    if (!r.error) { SYN = sig; ls('bnd_sync_sig', sig) }
  } catch (e) {}
}
D.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#es')) setTimeout(syncProfile, 900) }, true);
setTimeout(syncProfile, 3000);
function ensureCall() {
  hideOld();
  tidy();
  D.querySelectorAll('.bnd-row').forEach(function (r) {
    var p = r.parentNode; if (!p || p.querySelector('a[data-bnd="call"]')) return;
    var c = r.querySelector('[data-bnd="chat"],[data-aze="chat"]'), d = c ? dial(c.getAttribute('data-bnd-p') || c.getAttribute('data-aze-p')) : '', a = el('a', 'azb-btn', '\uD83D\uDCDE Call');
    a.setAttribute('data-bnd', 'call'); if (d) a.href = 'tel:' + d; p.appendChild(a);
  });
}
function badges() {
  ensureCall();
  D.querySelectorAll('[data-bnd="chat"]').forEach(function (b) {
    var n = 0, id = b.getAttribute('data-bnd-id'); inb.forEach(function (t) { if (t.band_key === id) n += t.unread || 0 });
    var i = b.querySelector('.aze-n'); if (i) { i.textContent = n; i.style.display = n ? 'inline-block' : 'none' }
  });
}
var IDD = 0;
async function ensureId() {
  if (IDD) return;
  var id = await whoIs(ls('bnd_name'), ls('bnd_phone')); if (!id) return;
  var h = await call('evx_hello', { p_name: id.n, p_phone: id.p });
  if (!h.error) { IDD = 1; ls('bnd_name', id.n); ls('bnd_phone', id.p) }
}
var PREV = null;
function showPop(t) {
  var old = D.querySelector('.bnd-pop'); if (old) old.remove();
  var owner = t.role === 'owner', name = owner ? (t.peer || 'Client') : t.title, p = el('button', 'bnd-pop'), tx = el('div', 'bnd-ptx');
  p.type = 'button'; p.appendChild(ring(name, 38)); tx.appendChild(el('b', null, name)); tx.appendChild(el('span', null, t.last || 'New message')); p.appendChild(tx);
  p.onclick = function () { p.remove(); openChat({ tid: t.id, bid: t.band_key, title: t.title, fromInbox: true }) };
  D.body.appendChild(p); setTimeout(function () { p.remove() }, 7000);
}
function popNew() {
  var cur = {}; inb.forEach(function (t) { cur[t.id] = t.unread || 0 });
  if (PREV) inb.forEach(function (t) { if ((t.unread || 0) > (PREV[t.id] || 0) && !OV) showPop(t) });
  PREV = cur;
}
async function pollInbox() {
  await ensureId();
  var r = await rpc('bnd_inbox'); if (r.error || !Array.isArray(r.data)) { fab.style.display = 'none'; return }
  inb = r.data; var n = 0; inb.forEach(function (t) { n += t.unread || 0 });
  var pend = 0; inb.forEach(function (t) { if (t.role === 'owner') pend += t.pending || 0 }); fab.style.display = (n > 0 || pend > 0) ? 'flex' : 'none'; popNew(); fb.textContent = n; fb.style.display = n ? 'block' : 'none';
  if (tot >= 0 && n > tot) ding(); tot = n; badges(); try { D.title = (n ? '(' + n + ') ' : '') + D.title.replace(/^\(\d+\)\s*/, '') } catch (e) {}
}
D.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('[data-bnd]'); if (!b) return;
  if (b.getAttribute('data-bnd') === 'call') {
    e.stopPropagation();
    var cn = b.tagName === 'A' ? String(b.getAttribute('href') || '').replace(/^tel:/, '') : dial(b.getAttribute('data-bnd-p'));
    if (b.tagName === 'A' && cn && isMob()) return;
    e.preventDefault(); callGo(cn); return;
  }
  e.preventDefault(); e.stopPropagation();
  var k = b.getAttribute('data-bnd'), ph = b.getAttribute('data-bnd-p') || '';
  if (k === 'group') { openGroup({ bid: b.getAttribute('data-bnd-id'), title: b.getAttribute('data-bnd-t') || 'Band' }); return }
  if (k === 'group') { var u = location.href.split('#')[0], tt = b.getAttribute('data-bnd-t') || 'Band'; if (navigator.share) { navigator.share({ title: tt, url: u }).catch(function () {}) } else { try { navigator.clipboard.writeText(u); toast('Link copied') } catch (x) { toast(u) } } return }
  if (k === 'call') { var dg = b.tagName === 'A' ? String(b.getAttribute('href') || '').replace(/^tel:/, '') : dial(ph); if (!dg) { var cc = b.closest && b.closest('.azb-card'), ce = cc && cc.querySelector('[data-aze-p]'); dg = ce ? dial(ce.getAttribute('data-aze-p')) : '' } if (dg) location.href = 'tel:' + dg; else toast('No phone number for this band'); return }
  openChat({ bid: b.getAttribute('data-bnd-id'), title: b.getAttribute('data-bnd-t') || 'Band', phone: ph, tab: k === 'book' ? 'book' : 'chat' });
}, true);
setInterval(badges, 1500); setInterval(pollInbox, 4000); setTimeout(pollInbox, 1500);
D.addEventListener('visibilitychange', function () { if (!D.hidden) pollInbox() }); window.addEventListener('focus', pollInbox);
} catch (e) { console.error('bnd', e) } })();

;(function () {
  var D = document, cache = {}, failAt = {}, busy = {};
  function dial9(p) { var d = String(p || '').replace(/\D/g, '').slice(-9); return d.length === 9 ? '+251' + d : '' }
  function client() {
    if (window.azSupabase && window.azSupabase.rpc) return window.azSupabase;
    if (window.azSb && window.azSb.rpc) return window.azSb;
    for (var k in window) { try { var o = window[k]; if (o && o.rpc && o.auth) return o } catch (e) {} }
    return null;
  }
  function say(m) {
    var t = D.createElement('div'); t.textContent = m;
    t.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:100000;background:#071a2e;color:#e8f6ff;border:1px solid #00d5ff;border-radius:14px;padding:10px 16px;font:600 14px system-ui;max-width:85%;text-align:center';
    D.body.appendChild(t); setTimeout(function () { t.remove() }, 3500);
  }
  async function lookup(id) {
    if (cache[id]) return { n: cache[id] };
    var c = client(); if (!c) return { n: '', e: 'not connected yet, try again' };
    try {
      var r = await c.rpc('bnd_call_number', { p_id: id });
      if (r.error) return { n: '', e: r.error.message || 'lookup error' };
      var n = dial9(r.data); if (n) cache[id] = n;
      return { n: n, e: n ? '' : 'no number saved on this post' };
    } catch (x) { return { n: '', e: String((x && x.message) || x) } }
  }
  function fix() {
    D.querySelectorAll('.bnd-row').forEach(function (r) {
      var p = r.parentNode, c = r.querySelector('[data-aze-id]'); if (!p || !c) return;
      var id = c.getAttribute('data-aze-id'); if (!id) return;
      var a = p.querySelector('a[data-bcall]'), old = p.querySelector('a[data-bnd="call"]');
      if (!a) {
        a = D.createElement('a'); a.className = old ? old.className : 'azb-btn';
        a.setAttribute('data-bcall', id); a.textContent = '\uD83D\uDCDE Call';
        var f = dial9(c.getAttribute('data-aze-p')); if (f) a.setAttribute('href', 'tel:' + f);
        p.appendChild(a);
      }
      if (old) old.style.setProperty('display', 'none', 'important');
      if (!a.getAttribute('href') && !busy[id] && (!failAt[id] || Date.now() - failAt[id] > 15000)) {
        busy[id] = 1;
        lookup(id).then(function (res) { busy[id] = 0; if (res.n) a.setAttribute('href', 'tel:' + res.n); else failAt[id] = Date.now() });
      }
    });
  }
  D.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-bcall]'); if (!a) return;
    e.stopPropagation();
    if (a.getAttribute('href')) return;
    e.preventDefault();
    lookup(a.getAttribute('data-bcall')).then(function (res) {
      if (res.n) { a.setAttribute('href', 'tel:' + res.n); location.href = 'tel:' + res.n } else say('Cannot call: ' + (res.e || 'no number'));
    });
  }, true);
  setInterval(fix, 1500); setTimeout(fix, 500);
})();
