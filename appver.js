/* appver.js - version badge, Update Now sheet and required update for every page except index.html (index has it built in).
   Each page needs: <meta name="app-version"> <meta name="app-date"> and <script src="appver.js"></script>.
   The newest version and the What's new list are read from index.html.  One version number per upload (the meta tags in the head).
   Green = up to date. Orange = a newer file is on the server. Behind 3 months = locked until updated. */
(function () {
  var CUR = (document.querySelector('meta[name="app-version"]') || {}).content || '0';
  var CUR_D = (document.querySelector('meta[name="app-date"]') || {}).content || '';
  var PAGE_SYS = ({ 'department.html': 'dept', 'dept-app.html': 'dept', 'payroll.html': 'payroll', 'assetmanagement.html': 'assets', 'todolist.html': 'todo', 'maintenance.html': 'owner' })[(location.pathname.split('/').pop() || '')] || '';
  var LOCK_DAYS = 90, latest = null, busy = false, reqV = '';
  var D = {
    en: { ver: 'Version', latest: 'Latest', upd: 'Update Now', updBtn: 'Update', upT: 'Updating to Version ', wait: 'Please do not close this page', dl: 'Downloading...', fin: 'Almost done...', wnT: 'What\'s new in ', wnS: 'Updated ', go: 'Continue', reqT: 'Update required', reqS: 'Your version is more than 3 months old.', reqW: 'You cannot continue until you update.', reqO: 'The administrator requires everyone to update now.', fail: 'Could not update. Check the internet and try again.', retry: 'Try again', ready: ' is ready' },
    km: { ver: 'កំណែ', latest: 'ថ្មីបំផុត', upd: 'Update Now', updBtn: 'អាប់ដេត', upT: 'កំពុងអាប់ដេតទៅកំណែ ', wait: 'សូមកុំបិទទំព័រនេះ', dl: 'កំពុងទាញយក...', fin: 'ជិតរួចហើយ...', wnT: 'អ្វីថ្មីក្នុងកំណែ ', wnS: 'អាប់ដេតនៅ ', go: 'បន្ត', reqT: 'ត្រូវតែអាប់ដេត', reqS: 'កំណែរបស់អ្នកចាស់ជាង ៣ ខែ។', reqW: 'អ្នកមិនអាចបន្តបានទេ លុះត្រាតែអាប់ដេត។', reqO: 'អ្នកគ្រប់គ្រងតម្រូវឱ្យគ្រប់គ្នាអាប់ដេតឥឡូវនេះ។', fail: 'អាប់ដេតមិនបាន។ សូមពិនិត្យអ៊ីនធឺណិត ហើយព្យាយាមម្តងទៀត។', retry: 'ព្យាយាមម្តងទៀត', ready: ' រួចរាល់' },
    zh: { ver: '版本', latest: '最新', upd: '立即更新', updBtn: '更新', upT: '正在更新到版本 ', wait: '请不要关闭此页面', dl: '下载中...', fin: '即将完成...', wnT: '新功能 ', wnS: '更新于 ', go: '继续', reqT: '需要更新', reqS: '你的版本已超过 3 个月。', reqW: '更新后才能继续使用。', reqO: '管理员要求所有人立即更新。', fail: '更新失败。请检查网络后重试。', retry: '重试', ready: ' 已就绪' }
  };
  function lg() { var c = 'en'; try { if (typeof currentLang === 'string') c = currentLang; else if (typeof lang === 'string') c = lang; else c = localStorage.getItem('appLang') || localStorage.getItem('lang') || 'en'; } catch (e) { try { c = localStorage.getItem('appLang') || 'en'; } catch (e2) {} } return D[c] ? c : 'en'; }
  function T(k) { return D[lg()][k]; }
  function num(v) { return parseFloat(v) || 0; }
  function days(a) { var t = Date.parse(a); return isNaN(t) ? 0 : (Date.now() - t) / 864e5; }
  function stale() { return !!(latest && num(latest.v) > num(CUR) && days(CUR_D) > LOCK_DAYS); }
  function required() { return !!(reqV && num(reqV) > num(CUR)); }
  function newer() { return !!((latest && num(latest.v) > num(CUR)) || required()); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var css = document.createElement('style');
  css.textContent = [
    '.vbWrap{display:flex;align-items:center;gap:6px;font:inherit;font-size:12.5px;color:#1e293b;white-space:nowrap;min-width:0;flex:1}',
    '.vbWrap .vbT{font-weight:500}',
    '.vbK{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:50%;background:#0f9f4a;flex:none;overflow:visible}',
    '.vbWrap .vbB{font-size:12px;padding:3px 9px;border-radius:8px;display:inline-flex;align-items:center;gap:5px;border:0;font-family:inherit;font-weight:700;letter-spacing:.01em}',
    '.vbWrap .vbB.g{background:#d3f0df;color:#0a6f33}',
    '.vbWrap .vbB.o{background:#ffe3d1;color:#b8470a;cursor:pointer}',
    '.vbWrap .vbB.o:hover{background:#ffd9c0}',
    'html.fr-col #frSide .vbWrap{display:none}',
    '#verFloat{display:block;padding:14px 18px 20px;margin:0;clear:both}#verFloat .vbWrap{flex:none}html.dock #verFloat .vbT{color:#fff}',
    'html.fresh.fr-in #verFloat{display:none}',
    '#frSide .fr-bot{justify-content:space-between;align-items:center;padding-left:8px;gap:2px}#frSide .fr-bot .fr-tgl{flex:none;width:32px;min-height:32px;padding:0}',
    '#frDrw .vbWrap{padding:14px 12px}',
    '#vuBg{position:fixed;inset:0;z-index:100000;background:rgba(15,23,42,.6);display:flex;align-items:center;justify-content:center;padding:16px;font-family:inherit}',
    '#vuBox{background:#fff;border-radius:20px;width:min(92vw,400px);max-height:90vh;overflow:auto;padding:26px 22px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.4);color:#0f172a}',
    '#vuBox .vuLg{margin:0 0 14px;display:flex;justify-content:center}#vuBox .hrLogo{color:#0b1d3a;font-size:38px}',
    '#vuBox .vuIc{width:68px;height:68px;border-radius:17px;margin:0 auto 12px;background:linear-gradient(135deg,#3b6cf6,#7b4df0);color:#fff;font-size:30px;font-weight:800;line-height:68px}',
    '#vuBox.warn .vuIc{background:linear-gradient(135deg,#f2711c,#e5484d)}',
    '#vuBox h3{font-size:18px;margin:0 0 4px}#vuBox .vuS{font-size:13px;color:#64748b}',
    '#vuBox .vuBar{height:8px;background:#e5e9f3;border-radius:9px;margin:18px 0 8px;overflow:hidden}',
    '#vuBox .vuBar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#3b6cf6,#7b4df0);border-radius:9px;transition:width .25s}',
    '#vuBox .vuBtn{display:block;width:100%;margin-top:16px;border:0;border-radius:12px;padding:12px;font:inherit;font-weight:700;font-size:15px;color:#fff;background:#3b6cf6;cursor:pointer}',
    '#vuBox.warn .vuBtn{background:#f2711c}',
    '#vuBox .vuW{background:#fdecec;color:#b42318;border-radius:10px;padding:9px;font-size:13px;font-weight:600;margin-top:12px}',
    '#vuBox .vuL{text-align:left;margin-top:14px}#vuBox .vuL div{display:flex;gap:12px;margin:12px 0}',
    '#vuBox .vuL .i{width:36px;height:36px;border-radius:11px;background:#eaf0ff;flex:none;display:flex;align-items:center;justify-content:center}',
    '#vuBox{position:relative}#vuBox .vuX{position:absolute;top:10px;right:10px;width:34px;height:34px;border:0;border-radius:50%;background:#f1f5f9;color:#475569;font-size:20px;line-height:1;cursor:pointer}',
    '.hrft .vbF{display:flex;justify-content:center;margin-top:6px}.hrft .vbF .vbB{font-size:12px;padding:3px 10px;border-radius:8px;display:inline-flex;align-items:center;gap:5px;font-weight:700}',
    '.hrft .vbF .vbB.g{background:#d3f0df;color:#0a6f33}.hrft .vbF .vbB.o{background:#ffe3d1;color:#b8470a;cursor:pointer}',
    '#vuBox .vuL b{display:block;font-size:14px}#vuBox .vuL span.d{font-size:12.5px;color:#64748b;line-height:1.4}'
  ].join('');
  document.head.appendChild(css);

  var LG = '<div class="vuLg"><span class="hrLogo" role="img" aria-label="HR203"><i>H</i><i>R</i><s></s><i>2</i><i>0</i><i>3</i></span></div>';
  var IC = { dock: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3b6cf6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8"/><rect x="7" y="13" width="3" height="2" rx=".5"/><rect x="11" y="13" width="3" height="2" rx=".5"/><rect x="15" y="13" width="2" height="2" rx=".5"/></svg>', paper: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3b6cf6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/></svg>', scope: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3b6cf6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="2"/></svg>', carry: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3b6cf6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M9 16h6m-2.5-2.5L15 16l-2.5 2.5"/></svg>', book: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3b6cf6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/><path d="M9 8h6"/></svg>', ver: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3b6cf6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V6m0 0-5 5m5-5 5 5"/><path d="M5 20h14"/></svg>', star: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3b6cf6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/></svg>' };
  var CK = '<span class="vbK"><svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M1.6 5.3l2.3 2.3 4.5-4.7" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
  function badge() {
    return '<div class="vbWrap"><span class="vbT">' + T('ver') + ': ' + esc(CUR) + '</span>' +
      (newer() ? '<span role="button" tabindex="0" class="vbB o" data-vb="up">' + T('upd') + '</span>' : '<span class="vbB g">' + T('latest') + ' ' + CK + '</span>') + '</div>';
  }
  function loggedIn() { try { return !!(sessionStorage.getItem('loggedInAccountName') || sessionStorage.getItem('isLoggedIn') === 'true' || sessionStorage.getItem('empLoggedInId') || sessionStorage.getItem('loggedInRole')); } catch (e) { return false; } }
  function put() {
    var inApp = loggedIn();
    Array.prototype.forEach.call(document.querySelectorAll('.hrft'), function (f) {
      var v = f.querySelector('.v'); if (v) { var s = 'Version ' + CUR; if (v.textContent !== s) v.textContent = s; }
      var p = f.querySelector('.vbF');
      if (!inApp) { if (p) p.remove(); return; }
      var inner = newer() ? '<span role="button" tabindex="0" class="vbB o" data-vb="up">' + T('upd') + '</span>' : '<span class="vbB g">' + T('latest') + ' ' + CK + '</span>';
      if (!p) { p = document.createElement('div'); p.className = 'vbF'; f.appendChild(p); }
      if (p.getAttribute('data-h') !== inner) { p.innerHTML = inner; p.setAttribute('data-h', inner); }
    });
    var ov = document.getElementById('vuBg');
    if ((stale() || required()) && !ov) showMust();
    else if (ov && ov.getAttribute('data-must') === '1' && !busy && !stale() && !required()) ov.remove();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-vb]'); if (!b) return;
    var k = b.getAttribute('data-vb');
    if (k === 'go') doUpdate(); else if (k === 'up') openUpdate(); else if (k === 'x') { var o = document.getElementById('vuBg'); if (o && !busy) o.remove(); }
  });

  function overlay(cls, html) {
    var o = document.getElementById('vuBg'); if (!o) { o = document.createElement('div'); o.id = 'vuBg'; document.body.appendChild(o); }
    o.innerHTML = '<div id="vuBox" class="' + cls + '">' + html + '</div>'; return o;
  }
  function showMust() {
    var ov = overlay('warn', LG + '<h3>' + T('reqT') + '</h3><div class="vuS">' + T(required() ? 'reqO' : 'reqS') + '</div><div class="vuW">' + T('reqW') + '</div><button type="button" class="vuBtn" data-vb="go">' + T('upd') + '</button>');
    ov.setAttribute('data-must', '1');
  }
  function doUpdate() {
    if (busy) return; busy = true;
    var nv = latest ? latest.v : '';
    overlay('', LG + '<h3>' + T('upT') + esc(nv) + '</h3><div class="vuS">' + T('wait') + '</div><div class="vuBar"><i id="vuF"></i></div><div class="vuS" id="vuP">' + T('dl') + ' 0%</div>');
    var f = document.getElementById('vuF'), p = document.getElementById('vuP'), pct = 0;
    function set(n) { pct = Math.max(pct, Math.min(100, Math.round(n))); f.style.width = pct + '%'; p.textContent = (pct >= 100 ? T('fin') : T('dl') + ' ' + pct + '%'); }
    var url = 'index.html?_u=' + Date.now();
    fetch(url, { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('http');
      var total = +r.headers.get('content-length') || (document.documentElement.outerHTML.length * 1.05), got = 0;
      if (!r.body || !r.body.getReader) return r.text().then(function () { set(90); });
      var rd = r.body.getReader();
      return (function pump() { return rd.read().then(function (x) { if (x.done) return; got += x.value.length; set(Math.min(90, got / total * 90)); return pump(); }); })();
    }).then(function () {
      set(92);
      var sw = navigator.serviceWorker && navigator.serviceWorker.controller;
      if (sw) {
        return new Promise(function (ok) {
          var ch = new MessageChannel(), done = false;
          ch.port1.onmessage = function () { if (!done) { done = true; ok(); } };
          setTimeout(function () { if (!done) { done = true; ok(); } }, 10000);
          sw.postMessage({ type: 'apply' }, [ch.port2]);
        });
      }
      var jobs = [];
      try { if (window.caches && caches.keys) jobs.push(caches.keys().then(function (k) { return Promise.all(k.map(function (n) { return caches.delete(n); })); })); } catch (e) {}
      return Promise.all(jobs);
    }).then(function () {
      set(100);
      try { localStorage.setItem('appVer.from', CUR); localStorage.setItem('appVer.show', '1'); } catch (e) {}
      setTimeout(function () { location.replace(location.pathname + '?_v=' + encodeURIComponent(nv) + '&_t=' + Date.now() + location.hash); }, 500);
    }).catch(function () {
      busy = false;
      overlay((stale() || required()) ? 'warn' : '', LG + '<h3>' + T('fail') + '</h3><button type="button" class="vuBtn" data-vb="go">' + T('retry') + '</button>');
    });
  }

  function tr(it, l) { return (it[l] || it.en); }
  function showNews(list) {
    var l = lg(), nv = latest ? latest.v : CUR, nd = latest ? latest.d : CUR_D;
    var h = '<button type="button" class="vuX" data-vb="x" aria-label="Close">&times;</button>' + LG + '<h3>' + T('wnT') + esc(nv) + '</h3><div class="vuS">' + T('wnS') + esc(nd) + '</div><div class="vuL">';
    list.forEach(function (n) { n.items.forEach(function (it) { var x = tr(it, l); h += '<div><span class="i">' + (IC[it.ic] || IC.star) + '</span><span><b>' + esc(x[0]) + '</b><span class="d">' + esc(x[1]) + '</span></span></div>'; }); });
    overlay('', h + '</div><button type="button" class="vuBtn" data-vb="go">' + T('updBtn') + '</button>');
  }
  function openUpdate() {
    if (busy) return;
    if (stale() || required()) { showMust(); return; }
    var from = CUR, to = latest ? latest.v : CUR;
    var sy = PAGE_SYS;
    var list = [];
    ((latest && latest.news) || []).forEach(function (n) {
      if (!(num(n.v) > num(from) && num(n.v) <= num(to))) return;
      var its = n.items.filter(function (it) { return !it.sys || !sy || it.sys.indexOf(sy) >= 0; });
      if (its.length) list.push({ v: n.v, items: its });
    });
    if (list.length) showNews(list); else doUpdate();
  }
  function check() {
    if (busy || location.protocol === 'file:') return;
    fetch('index.html?_c=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      var v = /<meta name="app-version" content="([^"]+)"/.exec(t), d = /<meta name="app-date" content="([^"]+)"/.exec(t);
      if (v) { var nw = []; try { var m = /id="appNews" type="application\/json">([\s\S]*?)<\/script>/.exec(t); if (m) nw = JSON.parse(m[1]) || []; } catch (e) {} latest = { v: v[1], d: d ? d[1] : '', news: nw }; put(); }
    }).catch(function () {});
  }
  function regSW() {
    try {
      if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
      if (/[?&]nosw=1/.test(location.search)) { navigator.serviceWorker.getRegistrations().then(function (r) { r.forEach(function (x) { x.unregister(); }); }); return; }
      navigator.serviceWorker.register('sw.js').catch(function () {});
    } catch (e) {}
  }
  function devId() { try { var d = localStorage.getItem('hrDevId'); if (!d) { d = 'd' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4); localStorage.setItem('hrDevId', d); } return d; } catch (e) { return window.__hd || (window.__hd = 'x' + Math.random().toString(36).slice(2, 9)); } }
  function devLabel() { var u = navigator.userAgent || '', b = /Edg\//.test(u) ? 'Edge' : /OPR\//.test(u) ? 'Opera' : /Chrome\//.test(u) ? 'Chrome' : /Firefox\//.test(u) ? 'Firefox' : /Safari\//.test(u) ? 'Safari' : 'Browser', o = /Android/.test(u) ? 'Android' : /iPhone|iPad|iPod/.test(u) ? 'iOS' : /Windows/.test(u) ? 'Windows' : /Mac OS/.test(u) ? 'Mac' : /Linux/.test(u) ? 'Linux' : ''; return b + (o ? ' · ' + o : ''); }
  function acct() { try { var n = sessionStorage.getItem('loggedInAccountName'); if (n) return String(n); var id = sessionStorage.getItem('empLoggedInId'); if (id) { try { var e = employees.filter(function (x) { return String(x.id) === String(id); })[0]; if (e && (e.name || e.fullName)) return String(e.name || e.fullName); } catch (_) {} return String(id); } } catch (e) {} return ''; }
  var lastSig = '';
  function report(force) {
    try {
      if (typeof db === 'undefined' || !db.ref || typeof firebase === 'undefined') return;
      var a = acct(); if (!a) return;
      var sig = a + '|' + CUR; if (!force && sig === lastSig) return; lastSig = sig;
      var k = (devId() + '__' + a).replace(/[.#$\[\]\/]/g, '_').slice(0, 120);
      db.ref('appUpdate/seen/' + k).set({ n: a.slice(0, 80), v: String(CUR).slice(0, 10), at: firebase.database.ServerValue.TIMESTAMP, dv: devLabel(), d: devId() }).catch(function () { lastSig = ''; });
    } catch (e) {}
  }
  function pollReq() {
    try {
      if (typeof db === 'undefined' || !db.ref) return;
      db.ref('appUpdate/required').once('value').then(function (sn) { var v = sn.val(); reqV = (v && v.v) ? String(v.v) : ''; put(); }, function () {});
    } catch (e) {}
  }
  function boot() {
    try { if (/[?&]_v=|[?&]_u=|[?&]_c=/.test(location.search)) history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
    put(); setInterval(put, 1500);
    try { var q = 0, mo = new MutationObserver(function () { if (q) return; q = 1; requestAnimationFrame(function () { q = 0; put(); }); }); mo.observe(document.body, { childList: true, subtree: true }); } catch (e) {}
    check(); setInterval(check, 300000);
    setTimeout(report, 6000); setInterval(report, 5000); setInterval(function () { report(true); }, 1800000);
    regSW(); setTimeout(pollReq, 4000); setTimeout(pollReq, 12000); setInterval(pollReq, 45000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
