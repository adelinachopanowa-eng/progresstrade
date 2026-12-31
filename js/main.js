/* Мобилното меню покрива екрана под навигацията. Горният му ръб се взима от
   самата навигация в момента на отваряне — над нея може да стои горната лента
   или лентата за отпуск, затова фиксирано число би покрило бутона за затваряне.
   Докато менюто е отворено, страницата отдолу не се превърта.
   При затваряне менюто първо избледнява (класът .closing, 180 ms в CSS) и
   чак тогава се скрива. Ако посетителят е поискал по-малко движение в
   настройките на телефона, менюто се скрива веднага. */
var MM_BEZ_DVIZHENIE = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
function setMenu(open) {
  var mm = document.getElementById('mobile-menu');
  if (!mm) return;
  var nav = document.getElementById('main-nav');
  var h = document.getElementById('hamburger');
  clearTimeout(mm._zatvaryane);
  if (open) {
    mm.classList.remove('closing');
    if (nav) mm.style.top = Math.max(0, Math.round(nav.getBoundingClientRect().bottom)) + 'px';
    mm.classList.add('open');
  } else if (mm.classList.contains('open')) {
    if (MM_BEZ_DVIZHENIE) mm.classList.remove('open', 'closing');
    else {
      mm.classList.add('closing');
      mm._zatvaryane = setTimeout(function () { mm.classList.remove('open', 'closing'); }, 180);
    }
  }
  document.documentElement.classList.toggle('menu-open', open);
  if (h) h.setAttribute('aria-expanded', open ? 'true' : 'false');
}
function toggleMenu() {
  var mm = document.getElementById('mobile-menu');
  if (mm) setMenu(!mm.classList.contains('open') || mm.classList.contains('closing'));
}

/* ── Език на страницата ────────────────────────────────────────────────────
   Английската версия живее под /en/. Всичко останало е българско. Езикът
   се чете от пътя, а не от <html lang>, за да работи и при кеширан HTML. */
var NA_ANGLIYSKI = location.pathname.indexOf('/en/') === 0 || location.pathname === '/en';

/* Превключвателят на езика сочи точния превод на текущата страница.
   В HTML-а href-ът е началната страница на другия език, за да работи и без
   JavaScript; тук го заменяме с адреса от <link rel="alternate" hreflang>. */
(function () {
  var vrazki = document.querySelectorAll('a[data-lang-alt]');
  if (!vrazki.length) return;
  [].forEach.call(vrazki, function (a) {
    var ez = a.getAttribute('hreflang');
    var l = document.querySelector('link[rel="alternate"][hreflang="' + ez + '"]');
    if (l && l.href) a.href = l.href;
  });
})();

/* Текущият раздел в менюто получава златна черта отдолу. Страниците за
   отделните материали са под „Какво изкупуваме“. */
(function () {
  var path = location.pathname;
  var links = document.querySelectorAll('.nav-links > li > a');
  [].forEach.call(links, function (a) {
    var href = a.getAttribute('href') || '';
    if (href === '/' || href.charAt(0) !== '/') return;
    var hit = path.indexOf(href) === 0;
    if (!hit && href === '/kakvo-izkupuvame/')
      hit = /^\/(izkupuvane\/|izkupuvane-zhelyazo\/|izkupuvane-cvetni-metali\/)/.test(path);
    if (!hit && href === '/en/what-we-buy/')
      hit = /^\/en\/(ferrous-scrap|non-ferrous-scrap)\//.test(path);
    if (hit) a.setAttribute('aria-current', 'page');
  });
})();


const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => {
        link.style.color = '';
        link.style.fontWeight = '';
        if (link.getAttribute('href') === '#' + entry.target.id) {
          link.style.color = 'var(--green)';
          link.style.fontWeight = '700';
        }
      });
    }
  });
}, { rootMargin: '-50% 0px -50% 0px' });
sections.forEach(s => observer.observe(s));

/* Премиум: свиване/елевация на навигацията при скрол */
(function () {
  var nav = document.querySelector('.nav');
  if (!nav) return;
  var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 12); };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
})();

/* Форма за заявка: AJAX изпращане към Formspree, със задържане на сайта */
(function () {
  var forms = document.querySelectorAll('form.qform');
  if (!forms.length) return;
  forms.forEach(function (f) {
    f.addEventListener('submit', function (e) {
      if (!f.action || f.action.indexOf('formspree') === -1) return; // друг action — нормален submit
      e.preventDefault();
      var btn = f.querySelector('button[type=submit]');
      if (btn) {
        btn.disabled = true; btn.dataset.t = btn.textContent;
        btn.textContent = NA_ANGLIYSKI ? 'Sending…' : 'Изпращане…';
      }
      fetch(f.action, { method: 'POST', body: new FormData(f), headers: { 'Accept': 'application/json' } })
        .then(function (r) {
          if (r.ok) {
            window.location.href = NA_ANGLIYSKI ? '/en/thank-you/' : '/blagodarim/';
          }
          else { throw new Error('bad'); }
        })
        .catch(function () {
          if (btn) {
            btn.disabled = false;
            btn.textContent = btn.dataset.t || (NA_ANGLIYSKI ? 'Send request' : 'Изпрати заявка');
          }
          var n = f.querySelector('.form-note');
          if (n) {
            n.innerHTML = NA_ANGLIYSKI
              ? 'Something went wrong while sending. Please call <a href="tel:+359877775577" style="color:var(--green);font-weight:700;">+359 877 77 55 77</a> or write to progresstradesofia@gmail.com.'
              : 'Възникна проблем при изпращането. Моля, обадете се на <a href="tel:+359877775577" style="color:var(--green);font-weight:700;">0877 77 55 77</a> или пишете на progresstradesofia@gmail.com.';
            n.style.color = '#b00020';
          }
        });
    });
  });
})();

/* Мобилно меню: затваряне при клик на връзка и при Escape */
(function () {
  var mm = document.getElementById('mobile-menu');
  if (!mm) return;
  function close() { setMenu(false); }
  mm.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', close); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  /* Връщане назад от кеша на браузъра: менюто трябва да е затворено, а не
     замръзнало по средата на избледняването. */
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) { clearTimeout(mm._zatvaryane); mm.classList.remove('open', 'closing'); setMenu(false); }
  });
  /* При завъртане на таблета към широк екран менюто изчезва от CSS —
     затваряме го и тук, иначе страницата остава заключена за превъртане. */
  var wide = window.matchMedia('(min-width:1025px)');
  var onWide = function () { if (wide.matches) close(); };
  if (wide.addEventListener) wide.addEventListener('change', onWide); else if (wide.addListener) wide.addListener(onWide);
})();


/* ── Измерване: интерес и контакт ──────────────────────────────────────────

   Две събития, всяко веднъж на посещение:

     interest   първото от: клик на телефон, имейл или Viber; клик към
                картата; клик към /zayavka/; 20 секунди видимо време,
                сумирано за целия сайт; превъртане до половината на
                страницата; втора отворена страница в посещението
     contact    само при кликовете горе (без таймера), с параметър method:
                phone | email | viber | maps | quote_form

   Контактът винаги пуска и интерес, ако още не е пуснат — иначе се получава
   абсурдът повече контакти, отколкото заинтересовани.

   Броенето е в localStorage, а не в sessionStorage: sessionStorage е на
   раздел и човек с два отворени таба щеше да даде два интереса. Посещението
   свършва след 30 минути без активност — толкова е и сесията при Google.
   Така един и същи човек не дава интерес втори път, докато обикаля сайта,
   но връщане след седмица се брои наново.

   Сайтът не праща нищо сам. Всяко събитие излиза в dataLayer и контейнерът
   решава накъде да го подаде. Така Meta и Analytics тръгват от един и същи
   тригер в един и същи миг и броят едно и също. Събития, пуснати преди
   контейнерът да се е вдигнал, го чакат в масива. */
(function () {
  var KEY = 'pt_poseshtenie';
  var PROZOREC = 30 * 60 * 1000;         // 30 минути без активност
  var CEL = 20000;                       // 20 секунди видимо време
  var pamet = null;                      // резерва, ако хранилището е блокирано

  function sesiya() {
    var st = null;
    try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (!st || typeof st !== 'object') st = pamet;
    if (!st || typeof st !== 'object') st = {};
    if (st.t && Date.now() - st.t > PROZOREC) st = {};   // изтекло — ново посещение
    return st;
  }

  function zapishi(st) {
    st.t = Date.now();
    pamet = st;
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
  }

  /* Връща true само първия път в рамките на посещението. */
  function vednaj(name) {
    var st = sesiya();
    if (st[name]) { zapishi(st); return false; }        // активен е — удължаваме
    st[name] = 1; zapishi(st);
    return true;
  }

  function push(name, params) {
    (window.dataLayer = window.dataLayer || []).push(Object.assign({
      event: name,
      stranica: location.pathname,
      ustroystvo: matchMedia('(pointer:coarse)').matches ? 'mobilen' : 'desktop'
    }, params || {}));
  }

  function interest() {
    if (vednaj('interest')) push('interest');
  }

  function contact(method) {
    interest();                                          // контактът значи и интерес
    if (vednaj('contact')) push('contact', { method: method });
  }

  /* ── кликове ──
     capture, за да се брои дори ако друг обработчик спре събитието. */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('tel:') === 0) contact('phone');
    else if (href.indexOf('mailto:') === 0) contact('email');
    else if (href.indexOf('viber:') === 0) contact('viber');
    else if (href.indexOf('maps.app.goo.gl') > -1 || href.indexOf('google.com/maps') > -1) contact('maps');
  }, { passive: true, capture: true });

  /* Заявката се брои при кацане на /zayavka/, а не при клика към нея.
     Кликът напуска страницата и маркерът може да не успее да изпрати
     заявката си — при кацането такава гонка няма. Изисква се идване от
     сайта: който влиза направо от реклама или търсене, не е кликал нищо. */
  if (/^\/(zayavka|en\/request-a-quote)\/?$/.test(location.pathname) &&
      document.referrer.indexOf(location.origin) === 0) contact('quote_form');

  /* ── 20 секунди видимо време, сумирано за целия сайт ──
     Натрупаното стои в записа на посещението, затова осем секунди на една
     страница и дванайсет на следващата правят двайсет. Скритият раздел не
     се брои: отворен и забравен прозорец не е интерес. */
  (function () {
    if (sesiya().interest) return;
    var posledno = Date.now();
    document.addEventListener('visibilitychange', function () { posledno = Date.now(); });
    var taymer = setInterval(function () {
      var sega = Date.now(), delta = Math.min(sega - posledno, 2000);
      posledno = sega;                                  // таймерът в скрит раздел
      if (document.visibilityState !== 'visible') return;  // се забавя или спира,
      if (sesiya().interest) { clearInterval(taymer); return; }  // затова има таван
      var st = sesiya();
      st.vidimo = (st.vidimo || 0) + delta;
      zapishi(st);
      if (st.vidimo >= CEL) { clearInterval(taymer); interest(); }
    }, 1000);
  })();

  /* ── половината от страницата ──
     Процентът сам по себе си не е надежден: на къса страница едно плъзване
     с пръст минава половината, а страница, която се побира в екрана, изобщо
     няма скрол. Затова искаме и двете — половината от превъртаемото и поне
     600 px изминати, — а страниците без достатъчно скрол ги оставяме на
     останалите сигнали. */
  (function () {
    var maks = 0, pusnat = false;
    addEventListener('scroll', function () {
      if (pusnat) return;              // иначе всяко ново дъно чете и пише в
      var d = document.documentElement;   // хранилището насред самото скролване
      var prevartaemo = d.scrollHeight - innerHeight;
      if (prevartaemo < 400) return;
      var y = window.scrollY || d.scrollTop || 0;
      if (y <= maks) return;
      maks = y;
      if (y >= prevartaemo * 0.5 && y >= 600) { pusnat = true; interest(); }
    }, { passive: true });
  })();

  /* ── втора страница в посещението ──
     Който отвори втора страница, не е случаен минувач. Това е единственият
     сигнал, който не зависи нито от дължината на страницата, нито от
     устройството, нито от това колко бързо чете човекът. Броят се различни
     адреси, за да не мине презареждане за втора страница. */
  (function () {
    var st = sesiya();
    if (!st.pati) st.pati = [];
    if (st.pati.indexOf(location.pathname) < 0 && st.pati.length < 3)
      st.pati.push(location.pathname);
    zapishi(st);
    if (st.pati.length >= 2) interest();
  })();

  /* ── заявката е изпратена ──
     „Благодарим“ се вижда само след успешно изпращане на формата и е noindex,
     тоест никой не идва там от търсачка. Това е истинската конверсия. */
  if ((location.pathname.indexOf('/blagodarim') === 0 ||
       location.pathname.indexOf('/en/thank-you') === 0) && vednaj('zayavka'))
    push('zayavka_izpratena');
})();

/* ── Работно време и отпуск ─────────────────────────────────────────────────
   Пон–Пет 9:00–17:00 по българско време. Извън него показваме честно
   известие и насочваме към Viber и заявка, вместо да каним към обаждане,
   на което няма кой да отговори. Часът се чете за София, не по часовника
   на устройството — иначе клиент от друга часова зона вижда грешно.

   ОТПУСК: двата реда с датите по-долу са единственото, което се пипа.
   Текстът на лентата и на бележката се сглобява от тях, затова няма как да
   останат разминати. Празни дати значат изключено. Лентата се показва само
   в периода и изчезва сама след последния ден; разметката стои скрита в
   HTML, тоест ако скриптът не се изпълни, тя просто не се показва, вместо
   да лъже. */
(function () {
  var OTPUSK_OT = '2026-12-30';                 // първи ден включително, напр. '2027-08-30'
  var OTPUSK_DO = '2027-01-03';                 // последен ден включително; празно = изключено

  var d;
  try {
    d = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Sofia' }));
  } catch (e) { d = new Date(); }

  function iso(x) {
    return x.getFullYear() + '-' +
      ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2);
  }
  var dnes = iso(d);
  var vOtpusk = OTPUSK_OT && OTPUSK_DO && dnes >= OTPUSK_OT && dnes <= OTPUSK_DO;

  var MESECI = ['януари','февруари','март','април','май','юни',
                'юли','август','септември','октомври','ноември','декември'];
  var MONTHS = ['January','February','March','April','May','June',
                'July','August','September','October','November','December'];
  function slovom(isoData) {            // '2027-08-30' → '30 август' / '30 August'
    var ch = isoData.split('-');
    var m = (+ch[1]) - 1;
    return NA_ANGLIYSKI ? (+ch[2]) + ' ' + MONTHS[m] : (+ch[2]) + ' ' + MESECI[m];
  }

  function parviRaboten(isoData) {     // първият делничен ден след отпуската
    var ch = isoData.split('-');
    var x = new Date(+ch[0], ch[1] - 1, +ch[2] + 1);
    while (x.getDay() === 0 || x.getDay() === 6) x.setDate(x.getDate() + 1);
    return iso(x);
  }

  if (vOtpusk) {
    var bar = document.querySelector('[data-vacation]');
    if (bar) {
      var zagl = bar.querySelector('b');
      if (zagl) zagl.textContent = NA_ANGLIYSKI
        ? 'We are closed until ' + slovom(OTPUSK_DO) + ' inclusive and reopen on ' + slovom(parviRaboten(OTPUSK_DO)) + '.'
        : 'В отпуск сме до ' + slovom(OTPUSK_DO) + ' включително. Отново работим от ' + slovom(parviRaboten(OTPUSK_DO)) + '.';
      bar.classList.add('on');
    }
  }

  var notes = document.querySelectorAll('[data-closed-note]');
  if (!notes.length) return;
  var den = d.getDay(), chas = d.getHours() + d.getMinutes() / 60;
  var otvoreno = !vOtpusk && den >= 1 && den <= 5 && chas >= 9 && chas < 17;
  if (!otvoreno) {
    if (vOtpusk) {
      notes.forEach(function (n) {
        var t = n.querySelector('span') || n;
        t.textContent = NA_ANGLIYSKI
          ? 'We are closed until ' + slovom(OTPUSK_DO) + ' inclusive. Send a request or ' +
            'message us on Viber — we reply as soon as we are back.'
          : 'В отпуск сме до ' + slovom(OTPUSK_DO) + ' включително. Оставете ' +
            'заявка или пишете на Viber — отговаряме веднага след това.';
      });
    }
    notes.forEach(function (n) { n.classList.add('on'); });
  }
})();

/* ── Видео в „Как протича сделката“ на началната ──
   На страницата стои само корицата. Плейърът на YouTube (около 1 MB) се
   вдига при натискане, от youtube-nocookie, и тръгва веднага. */
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[data-yt]');
  if (!a || a.classList.contains('is-playing')) return;
  e.preventDefault();
  var f = document.createElement('iframe');
  f.src = 'https://www.youtube-nocookie.com/embed/' + a.getAttribute('data-yt') + '?autoplay=1&playsinline=1&rel=0';
  f.title = a.getAttribute('aria-label') || 'Видео';
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.setAttribute('allowfullscreen', '');
  a.classList.add('is-playing');
  a.removeAttribute('href');
  a.appendChild(f);
  (window.dataLayer = window.dataLayer || []).push({ event: 'video_play', video: a.getAttribute('data-yt') });
});

/* „Нашата площадка и техника“: снимките от площадката (/za-nas/ и /en/about/).
   Сменя ги само посетителят: с малките снимки, със стрелките, с клавишите
   или с пръст. На телефон се плъзгат настрани и скриптът не се включва. */
(function () {
  var root = document.querySelector('[data-tour]');
  if (!root) return;
  var narrow = window.matchMedia && window.matchMedia('(max-width:640px)');
  if (narrow && narrow.matches) {
    var later = function () { if (!narrow.matches) { off(); init(); } };
    var off = function () { if (narrow.removeEventListener) narrow.removeEventListener('change', later); else if (narrow.removeListener) narrow.removeListener(later); };
    if (narrow.addEventListener) narrow.addEventListener('change', later); else if (narrow.addListener) narrow.addListener(later);
    return;
  }
  init();
  function init() {
    var slides = root.querySelectorAll('.tour-slide');
    var tabs = root.querySelectorAll('.tour-tab');
    var count = root.querySelector('.tour-count b');
    var n = slides.length, cur = 0;
    root.classList.add('is-ready');

    function show(i) {
      cur = (i + n) % n;
      for (var k = 0; k < n; k++) {
        var on = k === cur;
        slides[k].classList.toggle('is-active', on);
        tabs[k].classList.toggle('is-active', on);
        tabs[k].setAttribute('aria-selected', on ? 'true' : 'false');
        tabs[k].tabIndex = on ? 0 : -1;
        if (on) { var img = slides[k].querySelector('img'); if (img) img.loading = 'eager'; }
      }
      if (count) count.textContent = cur + 1;
    }

    [].forEach.call(tabs, function (t, i) {
      t.addEventListener('click', function () { show(i); });
      t.addEventListener('keydown', function (e) {
        var d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 0;
        if (d) { e.preventDefault(); show(cur + d); tabs[cur].focus(); }
      });
    });
    [].forEach.call(root.querySelectorAll('.tour-arrow'), function (b) {
      b.addEventListener('click', function () { show(cur + (+b.getAttribute('data-dir'))); });
    });

    /* плъзгане с пръст по снимката */
    var stage = root.querySelector('.tour-stage'), x0 = null, y0 = null;
    stage.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(cur + (dx < 0 ? 1 : -1));
      x0 = null;
    }, { passive: true });
    show(0);
  }
})();

/* ── Картата в „Свържете се с нас“ ──
   Четирите пътя са в самата страница. Бутонът само сменя посоката, а CSS
   изтегля линията и показва километрите. Първият път се изчертава, когато
   картата влезе в екрана; без скрипт той си стои начертан. */
(function () {
  var k = document.querySelector('[data-karta]');
  if (!k) return;
  var bs = k.querySelectorAll('[data-ot]');
  bs.forEach(function (b) {
    b.addEventListener('click', function () {
      bs.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      k.dataset.karta = b.dataset.ot;
    });
  });
  if (!('IntersectionObserver' in window)) return;
  var parva = k.dataset.karta;
  k.dataset.karta = '';
  new IntersectionObserver(function (es, o) {
    if (!es[0].isIntersecting) return;
    o.disconnect();
    if (!k.dataset.karta) k.dataset.karta = parva;
  }, { threshold: 0.3 }).observe(k);
})();

/* ── Кантарът (/za-nas/ и /en/about/): камионът се тегли пълен, излиза и се връща празен ──
   Без скрипт се вижда готовата бележка. Със скрипт числата се появяват в реда,
   в който става претеглянето. */
(function () {
  var k = document.querySelector('[data-kantar]');
  if (!k) return;
  var but = k.querySelector('[data-kantar-but]'), kg = k.querySelector('[data-kg]');
  var PALEN = 38540, PRAZEN = 14080, sega = 0, zaet = false;
  var tiho = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  function pishi(n) { sega = n; kg.textContent = String(n).replace(/\B(?=(\d{3})+$)/g, NA_ANGLIYSKI ? ',' : '\u00a0') + (NA_ANGLIYSKI ? ' kg' : ' кг'); }
  function broi(kam, ms, posle) {
    if (tiho) { pishi(kam); if (posle) posle(); return; }
    var ot = sega, t0 = performance.now();
    (function stapka(t) {
      var u = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - u, 3);
      pishi(u < 1 ? Math.round((ot + (kam - ot) * e) / 20) * 20 : kam);
      if (u < 1) requestAnimationFrame(stapka); else if (posle) posle();
    })(t0);
  }
  function vlez(kg, posle) {
    k.classList.add('otlyavo'); k.classList.remove('nadyasno');
    void k.offsetWidth;
    k.classList.add('vliza'); k.classList.remove('otlyavo');
    setTimeout(function () { broi(kg, 900, posle); }, tiho ? 0 : 350);
  }
  function smeni(sast, tegl, posle) {
    zaet = true;
    k.classList.remove('vliza'); k.classList.add('nadyasno');
    broi(0, 600);
    setTimeout(function () { k.dataset.kantar = sast; vlez(tegl, function () { zaet = false; posle(); }); }, tiho ? 0 : 900);
  }
  but.hidden = false;
  k.classList.add('chaka');
  but.addEventListener('click', function () {
    if (zaet) return;
    if (k.dataset.kantar === 'palen') smeni('prazen', PRAZEN, function () { k.classList.remove('chaka'); but.textContent = NA_ANGLIYSKI ? 'Show it again' : 'Покажете отначало'; });
    else { k.classList.add('chaka'); smeni('palen', PALEN, function () { but.textContent = NA_ANGLIYSKI ? 'Weigh it empty' : 'Претеглете го празен'; }); }
  });
  if (tiho || !('IntersectionObserver' in window)) return;
  k.classList.add('otlyavo'); pishi(0); zaet = true;
  new IntersectionObserver(function (es, o) {
    if (!es[0].isIntersecting) return;
    o.disconnect();
    vlez(PALEN, function () { zaet = false; });
  }, { threshold: 0.5 }).observe(k.querySelector('.kn-ris'));
})();

/* ── Шублерът на страницата за желязо ──
   Плъзгачът, хапчетата и самата рисунка сменят дебелината (--mm), а класът
   се определя от нея. Без скрипт рисунката показва 8 мм и текстът е същият. */
(function () {
  var r = document.querySelector('[data-shb]');
  if (!r) return;
  var inp = r.querySelector('input'), ch = r.querySelector('[data-shb-chislo]'), svg = r.querySelector('.sh');
  var li = r.querySelectorAll('.shb-kl li'), but = r.querySelectorAll('.shb-b');
  var ime = { bonus: 'клас бонус', platno: 'плътно желязо', tanko: 'тънко желязо', mezhdu: 'класът се определя при огледа' };
  function mm(v) { return String(v).replace('.', ',') + ' мм'; }
  function set(v, skok) {
    v = Math.min(12, Math.max(0.5, Math.round(v * 2) / 2));
    var kl = v > 6 ? 'bonus' : v > 4 ? 'platno' : v < 3 ? 'tanko' : 'mezhdu';
    r.classList.toggle('skok', !!skok);
    r.style.setProperty('--mm', v);
    r.setAttribute('data-kl', kl);
    ch.textContent = mm(v);
    inp.value = v;
    inp.setAttribute('aria-valuetext', mm(v) + ', ' + ime[kl]);
    [].forEach.call(li, function (x) { x.classList.toggle('is-on', x.getAttribute('data-kl') === kl); });
    [].forEach.call(but, function (b) { b.setAttribute('aria-pressed', b.parentNode.getAttribute('data-kl') === kl ? 'true' : 'false'); });
  }
  inp.parentNode.hidden = false;
  inp.addEventListener('input', function () { set(+inp.value); });
  [].forEach.call(but, function (b) { b.addEventListener('click', function () { set(+b.getAttribute('data-mm'), true); }); });
  /* челюстта се дърпа и направо от рисунката */
  var x0 = null, v0 = 0;
  svg.addEventListener('pointerdown', function (e) { x0 = e.clientX; v0 = +inp.value; if (svg.setPointerCapture) svg.setPointerCapture(e.pointerId); });
  svg.addEventListener('pointermove', function (e) { if (x0 !== null) set(v0 + (e.clientX - x0) / svg.getBoundingClientRect().width * 732 / 14); });
  ['pointerup', 'pointercancel'].forEach(function (n) { svg.addEventListener(n, function () { x0 = null; }); });
})();

/* ── Кабелите: колко метал излиза от вашето количество ──
   Дяловете са в самата страница; скриптът само ги умножава по килограмите. */
(function () {
  var r = document.querySelector('[data-kabeli]');
  if (!r) return;
  var inp = r.querySelector('input'), out = r.querySelector('output');
  var b = document.querySelectorAll('[data-kab]'), ot = document.querySelectorAll('[data-kab-ot]');
  function br(n) { return String(n).replace(/(\d)(?=(\d{3})+$)/g, n > 9999 ? '$1\u00a0' : '$1'); }
  function smetni() {
    var q = +inp.value, t = br(q) + ' кг';
    out.textContent = t; inp.setAttribute('aria-valuetext', t);
    [].forEach.call(ot, function (x) { x.textContent = t; });
    [].forEach.call(b, function (x) {
      var d = x.getAttribute('data-kab').split('-');
      x.textContent = br(Math.round(q * d[0] / 100)) + '–' + br(Math.round(q * d[1] / 100)) + ' кг';
    });
  }
  r.hidden = false;
  inp.addEventListener('input', smetni);
})();

/* ── Районите (/rayoni/): мерна лента от площадката до избрания квартал ──
   Краят ѝ се мести от едно място на друго, вместо да изчезва и да се появява.
   Без скрипт остават картата с точките и списъкът по километри. */
(function () {
  var r = document.querySelector('[data-rayoni]');
  if (!r) return;
  var D = [719, 455], W = 1400, H = 1014;
  var nad = r.querySelector('.rr-nad'), lin = r.querySelector('.rr-lin'), et = r.querySelector('[data-et]');
  var metro = r.querySelector('[data-metro]'), tochka = r.querySelector('[data-tochka]');
  var tiho = window.matchMedia('(prefers-reduced-motion:reduce)').matches, sega = D.slice(), kadar;
  function risuvai(x, y) {
    var dx = x - D[0], dy = y - D[1], n = Math.hypot(dx, dy) || 1, k = 7 * W / nad.clientWidth;
    var a = -dy / n * k, b = dx / n * k;
    metro.setAttribute('d', 'M' + D + 'L' + [x, y] + 'M' + [x - a, y - b] + 'L' + [x + a, y + b]);
    tochka.setAttribute('d', 'M' + [x, y] + 'h.1');
    et.style.left = Math.max(8, Math.min(nad.clientWidth - et.offsetWidth - 8, x / W * nad.clientWidth - et.offsetWidth / 2)) + 'px';
    et.style.top = y / H * nad.clientHeight + (dy < 0 ? -et.offsetHeight - 14 : 14) + 'px';
    sega = [x, y];
  }
  function izmeri(i, vednaga) {
    var li = i.closest('.rr-red'), kam = i.value.split(',').map(Number), ot = sega, t0 = performance.now();
    et.hidden = false;
    et.innerHTML = i.nextElementSibling.textContent + ' <b>около ' + li.firstElementChild.textContent.replace(' ', '\u00a0') + '</b>';
    lin.style.setProperty('--h', li.offsetTop + parseFloat(getComputedStyle(li).paddingTop) + 'px');
    lin.querySelectorAll('.rr-red').forEach(function (x) {
      x.classList.toggle('do', x.offsetTop <= li.offsetTop);
      x.classList.toggle('tuk', x === li);
    });
    cancelAnimationFrame(kadar);
    if (tiho || vednaga) { risuvai(kam[0], kam[1]); return; }
    (function stapka(t) {
      var u = Math.max(0, Math.min(1, (t - t0) / 420)), e = 1 - Math.pow(1 - u, 3);
      risuvai(ot[0] + (kam[0] - ot[0]) * e, ot[1] + (kam[1] - ot[1]) * e);
      if (u < 1) kadar = requestAnimationFrame(stapka);
    })(t0);
  }
  function izbran() { return r.querySelector('input:checked'); }
  r.addEventListener('change', function (e) { izmeri(e.target); });
  r.querySelectorAll('label').forEach(function (l) {
    l.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') izmeri(l.firstElementChild); });
  });
  lin.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') izmeri(izbran()); });
  window.addEventListener('resize', function () { izmeri(izbran(), true); });
  if (!('IntersectionObserver' in window)) { izmeri(izbran(), true); return; }
  new IntersectionObserver(function (es, o) {
    if (es[0].isIntersecting) { o.disconnect(); izmeri(izbran()); }
  }, { threshold: 0.3 }).observe(r.querySelector('.rr-karta'));
})();

/* ── Проверка на код (/izkupuvane-metal/kodove-otpadaci/) ──
   Чете кодовете от таблиците на страницата, затова те остават единственият
   източник. Без скрипт полето не се показва. */
(function () {
  var f = document.querySelector('[data-kod]');
  if (!f) return;
  var pole = f.querySelector('input'), otg = f.querySelector('.kod-otg');
  var red = [].map.call(document.querySelectorAll('.code-table tr[id^="kod-"]'), function (tr) {
    var k = tr.cells, nash = k[2].textContent.trim();
    return { id: tr.id, kod: k[0].textContent.trim(), c: k[0].textContent.replace(/\D/g, ''), ime: k[1].textContent.trim(), nash: nash === '—' ? '' : nash, ot: k[3].textContent.trim() };
  });
  function el(t, txt, kam) { var e = document.createElement(t); if (txt) e.textContent = txt; if (kam) kam.appendChild(e); return e; }
  function pokazhi() {
    var c = pole.value.replace(/\D/g, '').slice(0, 6);
    pole.value = c.replace(/(\d\d)(?=\d)/g, '$1 ');
    otg.textContent = '';
    if (c.length < 2) { el('span', 'Въведете цифрите от вашия работен лист.', otg); return; }
    var n = red.filter(function (r) { return r.c.indexOf(c) === 0; });
    if (!n.length) {
      el('b', 'Този код не е в списъка.', otg);
      var p = el('span', 'Обадете се на ', otg), a = el('a', '0877 77 55 77', p);
      a.href = 'tel:+359877775577'; a.className = 'link-green';
      p.appendChild(document.createTextNode(' и ще проверим до 1 работен ден.'));
      return;
    }
    if (c.length < 6) {
      var d = el('div', '', otg); d.className = 'kod-izb';
      n.sort(function (a, b) { return a.c < b.c ? -1 : 1; }).forEach(function (r) {
        var b = el('button', '', d); b.type = 'button'; el('b', r.kod, b);
        b.appendChild(document.createTextNode(' ' + r.ime));
        b.addEventListener('click', function () { pole.value = r.c; pokazhi(); pole.focus(); });
      });
      return;
    }
    el('b', 'Да, приемаме ' + n[0].kod + '.', otg);
    el('span', n[0].ime + (n[0].nash && n[0].nash.toLowerCase() !== n[0].ime.toLowerCase() ? ' (' + n[0].nash + ')' : '') + '.', otg);
    el('span', 'От кого приемаме: ' + n[0].ot + '.' + (n[0].kod.indexOf('*') > 0 ? ' Звездичката означава опасен отпадък по класификацията.' : ''), otg);
  }
  f.addEventListener('submit', function (e) { e.preventDefault(); });
  pole.addEventListener('input', pokazhi);
  f.hidden = false; pokazhi();
})();
