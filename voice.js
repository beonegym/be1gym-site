/* BE ONE — جسر المايك للمساعد الصوتي «يا بي ون»
   النظام بيشتغل داخل إطار من جوجل، والمتصفحات (خصوصاً الآيفون) بتمنع المايك جوا الإطارات.
   هون صفحة be1gym.com نفسها بتسمع، وبتبعت النص للنظام. */
(function () {
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  /* اختصار Siri: be1gym.com/admin/?vc=النص — بينفّذ الأمر (بعد تأكيدك) */
  var pendingCmd = '';
  /* vb = النص بصيغة Base64 (أثبت من ترميز URL بالاختصارات) */
  function b64(x) {
    try {
      var s = String(x || '').replace(/ /g, '+').replace(/-/g, '+').replace(/_/g, '/').replace(/[^A-Za-z0-9+\/=]/g, '');
      while (s.length % 4) s += '=';
      var bin = atob(s), bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder('utf-8').decode(bytes);
    } catch (e) { return ''; }
  }
  try {
    var raw = location.search.slice(1).split('&'), vb = '', vc = '';
    raw.forEach(function (kv) { var i = kv.indexOf('='), k = i < 0 ? kv : kv.slice(0, i), v = i < 0 ? '' : kv.slice(i + 1); if (k === 'vb') vb = v; if (k === 'vc') { try { vc = decodeURIComponent(v.replace(/\+/g, ' ')); } catch (e) { vc = v; } } });
    pendingCmd = String((vb ? b64(decodeURIComponent(vb)) : '') || vc || '').trim().slice(0, 500);
    if (vb || vc) { var keep = raw.filter(function (kv) { return !/^(vb|vc)=/.test(kv) && kv; }); history.replaceState(null, '', location.pathname + (keep.length ? '?' + keep.join('&') : '')); }
  } catch (e) {}
  var fr = document.getElementById('app');
  var cur = null, curId = '';
  function okHost(o) { var h = ''; try { h = new URL(o).hostname; } catch (e) {} return /\.googleusercontent\.com$/.test(h) || h === 'script.google.com'; }
  function send(m) {
    m.beone = 'vc';
    (function post(w, d) {
      try { w.postMessage(m, '*'); } catch (e) {}
      if (d > 3) return;
      try { for (var i = 0; i < w.frames.length; i++) post(w.frames[i], d + 1); } catch (e) {}
    })(fr.contentWindow, 0);
  }
  var asked = false;
  function askTap(d) {
    var o = document.createElement('div');
    o.setAttribute('style', 'position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;font:700 16px Cairo,Tahoma,sans-serif;direction:rtl;color:#fff');
    o.innerHTML = '<div style="background:#17171a;border:1px solid #c8f031;border-radius:20px;padding:22px;max-width:320px;text-align:center;line-height:1.8">🎙️ المساعد الصوتي بدو إذن المايك<br><span style="font-weight:600;color:#9ca3af;font-size:14px">اضغط الزر واختار «سماح»</span><br><button type="button" style="margin-top:14px;width:100%;padding:13px;border:0;border-radius:12px;background:#c8f031;color:#0b0b0c;font:800 16px Cairo,Tahoma,sans-serif">اسمح بالمايك</button><br><a href="#" style="display:inline-block;margin-top:10px;color:#9ca3af;font-size:13px">مش هلأ</a></div>';
    o.querySelector('button').onclick = function () { o.remove(); d._g = 1; handle(d); };
    o.querySelector('a').onclick = function (ev) { ev.preventDefault(); o.remove(); send({ op: 'error', id: d.id, error: 'not-allowed' }); send({ op: 'end', id: d.id }); };
    document.body.appendChild(o);
  }
  function stop() { lastStop = Date.now(); if (cur) { var r = cur; cur = null; r.onend = null; r.onresult = null; r.onerror = null; try { r.abort(); } catch (e) {} if (curId) send({ op: 'end', id: curId }); curId = ''; } }
  window.addEventListener('message', function (e) {
    if (!okHost(e.origin)) return;
    var d = e.data || {};
    if (d.beone !== 'vcCmd') return;
    if (d.op === 'probe') { send({ op: 'hello', sr: !!SR }); if (pendingCmd) { var t = pendingCmd; pendingCmd = ''; setTimeout(function () { send({ op: 'cmd', text: t }); }, 300); } return; }
    if (d.op === 'stop') { cancelled[d.id] = 1; if (d.id === curId) stop(); else send({ op: 'end', id: d.id }); return; }
    if (d.op !== 'start') return;
    handle(d);
  });
  var lastStop = 0, cancelled = {};
  function handle(d) {
    /* الآيفون ما بيقبل تسجيل جديد مباشرة بعد إيقاف القديم — بنستنى شوي */
    if (cur) { stop(); lastStop = Date.now(); }
    var wait = 450 - (Date.now() - lastStop);
    if (wait > 0) { setTimeout(function () { if (!cancelled[d.id]) handle(d); }, wait); return; }
    if (cancelled[d.id]) return;
    if (!SR) { send({ op: 'error', id: d.id, error: 'unsupported' }); send({ op: 'end', id: d.id }); return; }
    var r = new SR(), id = String(d.id || '').slice(0, 40);
    r.lang = String(d.lang || 'ar-SA').slice(0, 10); r.interimResults = true; r.continuous = !!d.cont; r.maxAlternatives = Math.min(3, Number(d.alts) || 1);
    cur = r; curId = id;
    r.onresult = function (ev) {
      var items = [];
      for (var i = ev.resultIndex; i < ev.results.length; i++) { var res = ev.results[i], al = []; for (var k = 0; k < res.length && k < 3; k++) al.push(res[k].transcript); items.push({ t: res[0].transcript, f: res.isFinal, a: al }); }
      send({ op: 'result', id: id, idx: ev.resultIndex, items: items });
    };
    r.onerror = function (ev) {
      /* أول مرة على الآيفون: المتصفح بدو ضغطة على الصفحة نفسها ليطلب إذن المايك */
      if ((ev.error === 'not-allowed' || ev.error === 'service-not-allowed') && !d._g && !asked) { asked = true; r.onend = null; cur = null; curId = ''; askTap(d); return; }
      send({ op: 'error', id: id, error: ev.error });
    };
    r.onend = function () { if (cur === r) { cur = null; curId = ''; } send({ op: 'end', id: id }); };
    try { r.start(); } catch (x) { send({ op: 'error', id: id, error: 'not-allowed' }); r.onend(); }
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); });
})();
