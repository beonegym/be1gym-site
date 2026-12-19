/* BE ONE GYM — خيار تنزيل التطبيق
   • صفحة الإدارة: تطبيق الإدارة، بيظهر للإدارة بس بعد ما يسجّلوا دخول، وإذا مش منزّل
   • الصفحة الرئيسية وصفحة المشتركين: تطبيق المشتركين، إذا مش منزّل
   • بوابة الطاقم: تطبيق الطاقم (بيفتح على صفحات الموظف/المدرب)، بعد تسجيل الدخول
   • شاشة الحضور: ما بيظهر إشي */
(function () {
  var MAP = { member: 'member', members: 'member', m: 'member', admin: 'admin', app: 'admin', staff: 'staff', trainer: 'staff', team: 'staff', '': 'member' };
  var seg = (location.pathname.split('/').filter(Boolean)[0] || '').toLowerCase();
  if (seg === 'index.html') seg = '';
  var mode = MAP.hasOwnProperty(seg) ? MAP[seg] : '';
  if (!mode) return;

  var ls = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var INST = 'beone.inst.' + mode, DISM = 'beone.instx.' + mode;
  var ua = navigator.userAgent || '';
  var isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(ua);
  var standalone = (window.matchMedia && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches)) || navigator.standalone === true || document.referrer.indexOf('android-app://') === 0;
  try { if (document.referrer.indexOf('android-app://') === 0) sessionStorage.setItem('beone.twa', '1'); if (sessionStorage.getItem('beone.twa')) standalone = true; } catch (e) {}

  /* داخل التطبيق: نسجّل إنه منزّل وما بنعرض إشي */
  if (standalone) { ls.set(INST, '1'); if (mode === 'member') ls.set('beone.inst.member', '1'); return; }
  if (ls.get(INST)) return;
  var dx = Number(ls.get(DISM) || 0);
  if (dx && Date.now() - dx < 7 * 864e5) return;

  var deferred = null, shown = false, apkOk = false;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; maybeShow(); });
  window.addEventListener('appinstalled', function () { ls.set(INST, '1'); close(); });

  function loggedIn() { return mode === 'admin' ? !!ls.get('beone.wrap.app') : mode === 'staff' ? !!ls.get('beone.wrap.trainer') : true; }
  function canOffer() { return apkOk || deferred || isIOS; }

  var css = '#b1in{position:fixed;left:10px;right:10px;top:calc(10px + env(safe-area-inset-top));z-index:9999;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:16px;background:#17171a;border:1px solid #c8f031;color:#fff;font:600 14px Cairo,Tahoma,sans-serif;direction:rtl;box-shadow:0 10px 30px rgba(0,0,0,.5);max-width:460px;margin:0 auto;transform:translateY(-140%);transition:transform .35s}' +
    '#b1in.on{transform:none}#b1in img{width:40px;height:40px;border-radius:10px;flex:none}#b1in div{flex:1;line-height:1.35}#b1in small{display:block;color:#9ca3af;font-weight:600;font-size:12px}' +
    '#b1in a,#b1in button{font:800 14px Cairo,Tahoma,sans-serif;border:0;border-radius:10px;padding:9px 13px;cursor:pointer;text-decoration:none}#b1in .go{background:#c8f031;color:#0b0b0c}#b1in .x{background:none;color:#9ca3af;padding:6px 8px;font-size:18px}' +
    '#b1ios{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.7);display:flex;align-items:flex-end;justify-content:center;direction:rtl;font:600 15px Cairo,Tahoma,sans-serif;color:#fff}#b1ios>div{background:#17171a;border-radius:20px 20px 0 0;padding:20px 18px calc(20px + env(safe-area-inset-bottom));width:100%;max-width:480px;line-height:1.9}#b1ios b{color:#c8f031}#b1ios button{margin-top:12px;width:100%;padding:12px;border:0;border-radius:12px;background:#c8f031;color:#0b0b0c;font:800 15px Cairo,Tahoma,sans-serif}';

  function maybeShow() {
    if (shown || !loggedIn() || !canOffer()) return;
    shown = true;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var bar = document.createElement('div'); bar.id = 'b1in';
    var title = mode === 'admin' ? 'نزّل تطبيق إدارة BE ONE' : mode === 'staff' ? 'نزّل تطبيق طاقم BE ONE' : 'نزّل تطبيق BE ONE GYM';
    var sub = mode === 'admin' ? 'دخول أسرع للنظام من شاشة جوالك' : mode === 'staff' ? 'صفحتك وحضورك ومتدربيك بكبسة وحدة' : 'اشتراكك وحضورك وبرنامجك بكبسة وحدة';
    bar.innerHTML = '<img src="/icon-192.png" alt=""><div>' + title + '<small>' + sub + '</small></div>';
    var go;
    if (apkOk && mode !== 'admin' && !deferred) { go = document.createElement('a'); go.href = '/beone.apk'; go.setAttribute('download', 'BE-ONE-GYM.apk'); go.addEventListener('click', function () { setTimeout(close, 800); }); }
    else { go = document.createElement('button'); go.type = 'button'; go.addEventListener('click', install); }
    go.className = 'go'; go.textContent = 'تنزيل';
    var x = document.createElement('button'); x.type = 'button'; x.className = 'x'; x.setAttribute('aria-label', 'إغلاق'); x.textContent = '✕';
    x.addEventListener('click', function () { ls.set(DISM, String(Date.now())); close(); });
    bar.appendChild(go); bar.appendChild(x);
    document.body.appendChild(bar);
    setTimeout(function () { bar.className = 'on'; }, 50);
  }
  function close() { var b = document.getElementById('b1in'); if (b) { b.className = ''; setTimeout(function () { b.remove(); }, 400); } }
  function install() {
    if (deferred) {
      deferred.prompt();
      deferred.userChoice.then(function (c) { if (c && c.outcome === 'accepted') ls.set(INST, '1'); deferred = null; close(); });
      return;
    }
    if (apkOk && mode !== 'admin') { location.href = '/beone.apk'; return; }
    if (isIOS) iosHelp();
  }
  function iosHelp() {
    var m = document.createElement('div'); m.id = 'b1ios';
    m.innerHTML = '<div><b>تنزيل التطبيق على الآيفون</b><br>1) افتح الصفحة من <b>Safari</b><br>2) اضغط زر المشاركة <b>⬆︎</b> تحت<br>3) اختر <b>«إضافة إلى الشاشة الرئيسية»</b> ثم <b>إضافة</b><br><button type="button">تمام</button></div>';
    m.addEventListener('click', function (e) { if (e.target === m || e.target.tagName === 'BUTTON') { m.remove(); close(); } });
    document.body.appendChild(m);
  }

  /* الأندرويد (المشتركين): إذا ملف التطبيق موجود على الموقع بنعرض تحميله */
  if (isAndroid && mode !== 'admin') {
    try {
      fetch('/beone.apk', { method: 'HEAD', cache: 'no-store' }).then(function (r) {
        var t = (r.headers.get('content-type') || '').toLowerCase();
        apkOk = r.ok && t.indexOf('text/html') < 0; maybeShow();
      }).catch(function () {});
    } catch (e) {}
  }
  /* الإدارة: بيظهر بعد تسجيل الدخول بس */
  if (mode === 'admin' || mode === 'staff') {
    window.addEventListener('message', function (e) {
      var d = e.data || {};
      if (d.beone === 'tok' && d.page === (mode === 'admin' ? 'app' : 'trainer')) setTimeout(maybeShow, 1500);
    });
  }
  setTimeout(maybeShow, 3500);
  setTimeout(maybeShow, 9000);
})();
