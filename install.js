/* تثبيت تطبيق BE ONE GYM على الشاشة الرئيسية — أندرويد (زر تثبيت) وآيفون (شرح + فيديو) */
(function () {
  if ('serviceWorker' in navigator) { try { navigator.serviceWorker.register('/sw.js'); } catch (e) {} }
  var seg = (location.pathname.split('/').filter(Boolean)[0] || '').toLowerCase();
  if (!seg || seg === 'kiosk' || seg === 'lab' || seg === 'privacy.html') return;
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  if (standalone) return;
  var KEY = 'beone.inst.hide';
  try { var h = +localStorage.getItem(KEY) || 0; if (Date.now() - h < 5 * 86400000) return; } catch (e) {}
  var ua = navigator.userAgent || '';
  var isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var inApp = /FBAN|FBAV|Instagram|WhatsApp|Line\/|Snapchat|TikTok|GSA\//i.test(ua);
  var iosSafari = isIOS && !inApp && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  var deferred = null;

  var css = document.createElement('style');
  css.textContent = '#bi{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom));z-index:50;display:flex;align-items:center;gap:8px;background:#c8f031;color:#0b0b0c;border-radius:999px;padding:10px 8px 10px 16px;font:700 15px system-ui,-apple-system,Segoe UI,Tahoma,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.45);direction:rtl;max-width:calc(100% - 24px);white-space:nowrap;animation:biu .4s ease}' +
    '#bi b{cursor:pointer}#bi i{font-style:normal;cursor:pointer;opacity:.7;padding:2px 8px;font-size:16px}@keyframes biu{from{transform:translate(-50%,40px);opacity:0}}' +
    '#bg{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.82);display:flex;align-items:flex-end;justify-content:center;direction:rtl;font-family:system-ui,-apple-system,Segoe UI,Tahoma,sans-serif}' +
    '#bg .c{background:#141417;color:#fff;width:100%;max-width:460px;border-radius:22px 22px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom));max-height:92vh;overflow:auto}' +
    '#bg h3{margin:0 0 10px;font-size:19px}#bg video{width:100%;border-radius:14px;background:#000;display:block;max-height:52vh}' +
    '#bg ol{margin:12px 0;padding-inline-start:22px;line-height:1.9;font-size:15px}#bg ol b{color:#c8f031}' +
    '#bg button{width:100%;border:0;border-radius:14px;padding:13px;font:700 16px inherit;cursor:pointer;margin-top:6px}#bg .p{background:#c8f031;color:#0b0b0c}#bg .g{background:#26262b;color:#fff}' +
    '#bg .shr{display:inline-block;width:20px;height:20px;vertical-align:-4px}';
  document.head.appendChild(css);

  function hide(forDays) { var b = document.getElementById('bi'); if (b) b.remove(); if (forDays) try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} }
  function banner(text, onGo) {
    if (document.getElementById('bi')) return;
    var d = document.createElement('div'); d.id = 'bi';
    d.innerHTML = '<b>📲 ' + text + '</b><i title="إغلاق">✕</i>';
    d.querySelector('b').onclick = onGo;
    d.querySelector('i').onclick = function () { hide(true); };
    document.body.appendChild(d);
  }
  var SHARE = '<svg class="shr" viewBox="0 0 24 24" fill="none" stroke="#c8f031" stroke-width="2"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
  function guide() {
    var g = document.createElement('div'); g.id = 'bg';
    var body = inApp || !iosSafari
      ? '<h3>افتح الرابط في Safari أولاً</h3><ol><li>اضغط <b>⋯</b> أو <b>⋮</b> فوق الصفحة</li><li>اختر <b>فتح في Safari</b> (Open in Safari)</li><li>ثم اتبع خطوات التثبيت</li></ol><button class="p" id="bgc">📋 نسخ الرابط</button>'
      : '<h3>ثبّت تطبيق BE ONE GYM على الآيفون</h3><div style="position:relative"><video id="bgv" src="/install-iphone.mp4" playsinline controls preload="auto"></video><button id="bgs" style="display:none;position:absolute;top:10px;right:10px;width:auto;margin:0;padding:8px 14px;border-radius:999px;background:#c8f031;color:#0b0b0c;font:700 14px system-ui">🔊 شغّل الصوت</button></div>' +
        '<ol><li>اضغط زر المشاركة ' + SHARE + ' أسفل الشاشة <small style="color:#a1a1aa">(بالإصدار الجديد: <b>⋯</b> ثم «مشاركة»)</small></li><li>انزل واختر <b>إضافة إلى الشاشة الرئيسية</b></li><li>اضغط <b>إضافة</b> فوق — وصار التطبيق على شاشتك 🎉</li></ol>';
    g.innerHTML = '<div class="c">' + body + '<button class="g" id="bgx">إغلاق</button></div>';
    document.body.appendChild(g);
    g.onclick = function (e) { if (e.target === g) g.remove(); };
    g.querySelector('#bgx').onclick = function () { g.remove(); };
    var v = g.querySelector('#bgv');
    if (v) {
      var snd = g.querySelector('#bgs');
      v.muted = false; v.volume = 1;
      var pr = v.play();
      if (pr && pr.catch) pr.catch(function () { v.muted = true; v.play(); snd.style.display = 'block'; });
      snd.onclick = function () { v.muted = false; v.currentTime = 0; v.play(); snd.style.display = 'none'; };
      v.onvolumechange = function () { if (!v.muted) snd.style.display = 'none'; };
      g.querySelector('#bgx').onclick = function () { v.pause(); g.remove(); };
      g.onclick = function (e) { if (e.target === g) { v.pause(); g.remove(); } };
    }
    var cp = g.querySelector('#bgc');
    if (cp) cp.onclick = function () { try { navigator.clipboard.writeText(location.href); cp.textContent = '✅ تم النسخ — الصقه في Safari'; } catch (e) {} };
  }
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e;
    setTimeout(function () {
      banner('ثبّت تطبيق BE ONE', function () { if (!deferred) return; deferred.prompt(); deferred.userChoice.then(function () { deferred = null; hide(true); }); });
    }, 3500);
  });
  window.addEventListener('appinstalled', function () { hide(true); });
  if (isIOS) setTimeout(function () { banner('ثبّت التطبيق على الآيفون', guide); }, 4000);
})();
