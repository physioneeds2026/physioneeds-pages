(function () { 'use strict';
function pnxStart() {
var _r=document.getElementById('pnx'); if(!_r||_r.getAttribute('data-pnx-init'))return; _r.setAttribute('data-pnx-init','1');


  /* ================= SETTINGS — change numbers and links here only ================= */
  var CONFIG = {
    fee: 83000,              // scholarship fee
    listFee: 150000,         // crossed-out original fee
    downPayment: 2000,       // pay today on the EMI option
    emiMonths: 12,           // number of monthly EMIs
    emiAmount: 0,            // 0 = work it out as (fee - downPayment) / emiMonths. Set a number if your finance partner's EMI differs.
    oneTimeDiscountPct: 10,  // one-time payment discount
    booksValue: 5000,        // value of the 3 complimentary hardcopy books
    booksOnEmi: false,        // true = EMI learners get the books too
    fullPlanPid: 'p1',       // Graphy plan id of the one-time plan (data-pid on Graphy's buy button)
    emiPlanPid: '',          // Graphy plan id of the Rs 2,000 plan, once you create it. Empty = use the link or WhatsApp below.
    emiCheckoutUrl: '',      // Razorpay payment link for the Rs 2,000 booking of THIS course. Empty = open WhatsApp.
                             // In Razorpay, set the link's "redirect after payment" to your EMI details form, so learners land there after paying.
    financePartner: 'Jodo',  // name shown in the EMI terms
    music: true,             // false = remove the background music button
    whatsapp: '919990100373' // counsellor WhatsApp number, digits only
  };
  /* ================================================================================ */

  var root = document.getElementById('pnx');
  if (!root) return;
  var $ = function (s, el) { return (el || root).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || root).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  var motion = hasIO && !reduce;
  var preview = root.hasAttribute('data-preview');
  var inr = function (n) { return '\u20B9' + Math.round(n).toLocaleString('en-IN'); };
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function restart(node, cls) { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); }

  /* ---------- prices ---------- */
  var emi = CONFIG.emiAmount || (CONFIG.fee - CONFIG.downPayment) / CONFIG.emiMonths;
  var oneTime = CONFIG.fee * (1 - CONFIG.oneTimeDiscountPct / 100);
  var emiTotal = CONFIG.downPayment + emi * CONFIG.emiMonths;
  var V = {
    down: inr(CONFIG.downPayment), emi: inr(emi), months: String(CONFIG.emiMonths), fee: inr(CONFIG.fee),
    onetime: inr(oneTime), save: inr(CONFIG.fee - oneTime), books: inr(CONFIG.booksValue),
    list: inr(CONFIG.listFee), rest: inr(emi * CONFIG.emiMonths), pct: String(CONFIG.oneTimeDiscountPct)
  };
  $$('[data-v]').forEach(function (n) { var k = n.getAttribute('data-v'); if (V[k]) n.textContent = V[k]; });
  $$('[data-partner]').forEach(function (n) { n.textContent = CONFIG.financePartner; });

  /* ---------- click tracking: Clarity + GA4 + Meta + dataLayer ---------- */
  function track(name, props) {
    props = props || {};
    try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: 'fopr_' + name }, props)); } catch (e) {}
    try { if (typeof window.clarity === 'function') window.clarity('event', 'fopr_' + name); } catch (e) {}
    try { if (typeof window.gtag === 'function') window.gtag('event', 'fopr_' + name, props); } catch (e) {}
    try { if (typeof window.fbq === 'function') window.fbq('trackCustom', 'PGCOPR_' + name, props); } catch (e) {}
  }
  root.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-cta]') : null;
    if (t && root.contains(t)) track('click', { cta: t.getAttribute('data-cta') });
  });

  /* ---------- in-page links ---------- */
  root.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#pnx-"]') : null; if (!a) return;
    var target = document.getElementById(a.getAttribute('href').slice(1)); if (!target) return;
    e.preventDefault(); target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    /* pictures above can finish loading during the scroll and push the section down: settle once at the end */
    var settle = function () { var top = target.getBoundingClientRect().top; if (top > 120 || top < -40) target.scrollIntoView({ behavior: 'auto', block: 'start' }); };
    if ('onscrollend' in window) window.addEventListener('scrollend', settle, { once: true }); else window.setTimeout(settle, 1300);
  });

  /* ---------- reveal on scroll, headline word reveal ---------- */
  var revealIO = null;
  if (motion) {
    root.classList.add('js');
    revealIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('h2').forEach(function (h) {
      var tw = document.createTreeWalker(h, NodeFilter.SHOW_TEXT, null), texts = [], i = 0;
      while (tw.nextNode()) texts.push(tw.currentNode);
      texts.forEach(function (t) {
        var frag = document.createDocumentFragment();
        t.textContent.split(/(\s+)/).forEach(function (p) {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
          var w = el('span', 'w'), wi = el('span', 'wi', p); wi.style.transitionDelay = Math.min(i * 30, 600) + 'ms'; w.appendChild(wi); frag.appendChild(w); i++;
        });
        t.parentNode.replaceChild(frag, t);
      });
      h.classList.add('hl'); revealIO.observe(h);
    });
    $$('.rv').forEach(function (n) { revealIO.observe(n); });
  }

  /* ---------- one scroll loop: progress bar, header, parallax, zoom ---------- */
  var nav = $('#pnx-nav'), prog = $('#pnx-prog'), hv = $('#pnx-hv'), zooms = motion ? $$('.zm') : [];
  var lastY = window.pageYOffset, compact = false, ticking = false;
  function frame() {
    ticking = false;
    var y = window.pageYOffset, vh = window.innerHeight, max = document.documentElement.scrollHeight - vh;
    if (prog) prog.style.transform = 'scaleX(' + (max > 0 ? clamp(y / max) : 0).toFixed(4) + ')';
    if (Math.abs(y - lastY) > 8) {
      var c = y > lastY && y > 240;
      if (c !== compact) { compact = c; nav.classList.toggle('compact', c); }
      lastY = y;
    }
    if (!motion) return;
    if (hv && y < 1600) hv.style.setProperty('--sy', y.toFixed(0));
    zooms.forEach(function (z) {
      var r = z.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      z.style.setProperty('--p', clamp((vh - r.top) / (vh * 0.55)).toFixed(3));
    });
  }
  function onScroll() { if (!ticking) { ticking = true; window.requestAnimationFrame(frame); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  /* ---------- right-side section tabs: hover or tap to see names, click to jump ---------- */
  var rail = $('#pnx-rail');
  if (rail) {
    var rlinks = {}, touch = window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches;
    $$('a', rail).forEach(function (a) { rlinks[a.getAttribute('href').slice(1)] = a; });
    if (hasIO) {
      var spy = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          var a = rlinks[e.target.id]; if (!a) return;
          $$('a', rail).forEach(function (x) { x.removeAttribute('aria-current'); });
          a.setAttribute('aria-current', 'true');
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      Object.keys(rlinks).forEach(function (id) { var sec = document.getElementById(id); if (sec) spy.observe(sec); });
    }
    rail.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (touch && !rail.classList.contains('open')) { e.preventDefault(); e.stopPropagation(); rail.classList.add('open'); track('rail_open'); return; }
      if (!a) return;
      rail.classList.remove('open'); track('rail_jump', { to: a.getAttribute('href').slice(5) });
    }, true);
    document.addEventListener('click', function (e) { if (rail.classList.contains('open') && !rail.contains(e.target)) rail.classList.remove('open'); });
    window.addEventListener('scroll', function () { if (rail.classList.contains('open')) rail.classList.remove('open'); }, { passive: true });
  }

  /* ---------- pop-in motion: items appear one by one while a counter runs ---------- */
  $$('[data-pop]').forEach(function (box) {
    var items = $$('.pi', box), more = $('.pop-more', box), sec = box.closest('section'), cnt = sec ? $('[data-pop-count]', sec) : null;
    var gap = +box.getAttribute('data-pop') || 60, pulse = box.hasAttribute('data-pulse');
    if (!motion) return;
    box.classList.add('armed');
    items.forEach(function (it) { it.addEventListener('animationend', function () { it.classList.add('set'); it.classList.remove('pulse'); }); });
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; io.disconnect(); if (cnt) cnt.textContent = '0';
      var i = 0, t = window.setInterval(function () {
        if (i < items.length) { items[i].classList.add('on'); i++; if (cnt) cnt.textContent = String(i); return; }
        window.clearInterval(t); if (more) more.classList.add('on');
        if (pulse) window.setInterval(function () {
          var r = box.getBoundingClientRect(); if (r.bottom < 0 || r.top > window.innerHeight) return;
          restart(items[Math.floor(Math.random() * items.length)], 'pulse');
        }, 850);
      }, gap);
    }, { threshold: 0.12 });
    io.observe(box);
  });

  /* ---------- techniques: each name slams onto the stage, then settles into the list ---------- */
  (function () {
    var box = $('[data-slam]'), stage = $('#pnx-slam'); if (!box || !stage) return;
    var items = $$('.pi', box), word = $('#pnx-slam-word'), ring = $('.slam-ring', stage), nEl = $('#pnx-slam-n'), barEl = $('.slam-bar', stage);
    var sec = box.closest('section'), cnt = sec ? $('[data-pop-count]', sec) : null;
    if (!motion) return;
    var COL = ['#FBB02E', '#FFFFFF', '#6FE3D0', '#9DBDFF'], running = false, idle = null, timer = null;
    box.classList.add('armed');
    items.forEach(function (it) { it.addEventListener('animationend', function () { it.classList.add('set'); it.classList.remove('pulse'); }); });
    function show(i) {
      word.textContent = items[i].textContent; word.style.color = COL[i % COL.length];
      word.style.setProperty('--r', (((i % 3) - 1) * 2.5) + 'deg');
      restart(word, 'go'); restart(ring, 'go');
    }
    function run() {
      if (running) return; running = true;
      window.clearInterval(idle); window.clearTimeout(timer);
      items.forEach(function (it) { it.classList.remove('on', 'set', 'pulse'); });
      var i = 0;
      (function step() {
        if (i >= items.length) { running = false; cycle(); return; }
        show(i); items[i].classList.add('on'); i++;
        nEl.textContent = String(i); if (cnt) cnt.textContent = String(i);
        barEl.style.transform = 'scaleX(' + (i / items.length) + ')';
        timer = window.setTimeout(step, Math.max(120, 520 - i * 34));
      })();
    }
    function cycle() {
      var j = 0;
      idle = window.setInterval(function () {
        var r = stage.getBoundingClientRect(); if (r.bottom < 0 || r.top > window.innerHeight) return;
        var k = j % items.length; show(k); if (items[k].classList.contains('set')) restart(items[k], 'pulse'); j++;
      }, 1300);
    }
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); run(); } }, { threshold: 0.5 });
    io.observe(stage);
    stage.addEventListener('click', function () { run(); track('techniques_replay'); });
    stage.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); run(); } });
  })();

  /* ---------- moving strips: logos and technique photos ---------- */
  $$('[data-mq]').forEach(function (t) {
    if (!motion) return;
    Array.prototype.slice.call(t.children).forEach(function (k) {
      var c = k.cloneNode(true); c.setAttribute('aria-hidden', 'true'); $$('img', c).forEach(function (im) { im.alt = ''; }); t.appendChild(c);
    });
    t.classList.add('mq-on');
  });

  /* ---------- video players: keep the poster until the player says it is ready ---------- */
  var localFile = window.location.protocol === 'file:';
  function ready(fr) { fr.classList.add('ready'); }
  function failPlayer(fr, userClick) {
    var box = fr.parentNode; fr.remove(); if (!box) return;
    var b = $('.film-play', box); if (b) b.style.display = '';
    var sb = $('.snd', box); if (sb) sb.hidden = true;
    if (preview && !$('.film-off', box)) box.appendChild(el('span', 'film-off', 'Video is blocked in this chat preview. Download the file and open it in Chrome, or view it on your live page.'));
  }
  function watch(fr, userClick) {
    fr._user = userClick;
    fr.addEventListener('load', function () {
      if (!preview || localFile) { ready(fr); return; }
      var n = 0, t = window.setInterval(function () {
        if (fr.classList.contains('ready') || !fr.parentNode || ++n > 8) { window.clearInterval(t); return; }
        try { fr.contentWindow.postMessage(JSON.stringify({ method: 'getPaused' }), 'https://player.vimeo.com'); } catch (e) {}
      }, 450);
    });
    window.setTimeout(function () {
      if (fr.classList.contains('ready') || !fr.parentNode) return;
      if (preview && !localFile) { failPlayer(fr, userClick); return; }
      if (localFile) { ready(fr); return; }
      /* keep the poster until the player answers; keep asking for a while */
      var n = 0, t = window.setInterval(function () {
        if (fr.classList.contains('ready') || !fr.parentNode || ++n > 20) { window.clearInterval(t); return; }
        try { fr.contentWindow.postMessage(JSON.stringify({ method: 'getPaused' }), 'https://player.vimeo.com'); } catch (e) {}
      }, 1000);
    }, 5500);
  }
  window.addEventListener('message', function (e) {
    if (e.origin !== 'https://player.vimeo.com') return;
    $$('iframe').forEach(function (fr) { if (fr.contentWindow === e.source) ready(fr); });
  });
  document.addEventListener('securitypolicyviolation', function (e) {
    if (!/frame|child|default/.test(e.violatedDirective || '')) return;
    $$('iframe').forEach(function (fr) { if (!fr.classList.contains('ready')) failPlayer(fr, !!fr._user); });
  });

  /* ---------- hero: rotating skill, lazy video, sound ---------- */
  var rot = $('#pnx-rot');
  if (rot && !reduce) { var ri = 0, rn = rot.children.length; window.setInterval(function () { ri = (ri + 1) % rn; rot.style.transform = 'translateY(-' + (ri * 38) + 'px)'; }, 2200); }
  var hf = $('.vframe iframe'), snd = $('#pnx-snd'), soundOn = false;
  function loadHero() { if (hf && !hf.src) { hf.src = hf.getAttribute('data-src'); watch(hf, false); } }
  if (hf) { if (hasIO) { var hio = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { loadHero(); hio.disconnect(); } }, { rootMargin: '300px' }); hio.observe(hf); } else loadHero(); }
  if (snd && hf) snd.addEventListener('click', function () {
    loadHero(); soundOn = !soundOn; if (soundOn && music && music.isOn()) music.toggle();
    try {
      hf.contentWindow.postMessage(JSON.stringify({ method: 'setMuted', value: !soundOn }), 'https://player.vimeo.com');
      hf.contentWindow.postMessage(JSON.stringify({ method: 'setVolume', value: soundOn ? 1 : 0 }), 'https://player.vimeo.com');
      hf.contentWindow.postMessage(JSON.stringify({ method: 'play' }), 'https://player.vimeo.com');
    } catch (e) {}
    snd.textContent = soundOn ? 'Mute' : 'Tap for sound';
  });

  /* ---------- weekly plan: one month on the stage at a time, charts change in place ---------- */
  (function () {
    var stage = $('#pnx-wkg'), tabs = $('#pnx-wkt'); if (!stage || !tabs) return;
    var months = $$('.wkm', stage), btns = $$('.wkt-b', tabs), cur = 0, timer = null, T = 3400;
    function size() {
      var h = 0;
      months.forEach(function (m) { m.style.position = 'static'; h = Math.max(h, m.offsetHeight); m.style.position = ''; });
      if (h) stage.style.minHeight = h + 'px';
    }
    function go(i, drop) {
      cur = (i + months.length) % months.length;
      months.forEach(function (m, j) {
        var on = j === cur; m.classList.toggle('cur', on);
        if (on && drop && motion) { m.classList.remove('on'); void m.offsetWidth; m.classList.add('on'); }
        else if (on) m.classList.add('on');
      });
      btns.forEach(function (b, j) { b.setAttribute('aria-selected', j === cur ? 'true' : 'false'); });
    }
    function play() { if (timer || !motion) return; timer = window.setInterval(function () { go(cur + 1, true); }, T); }
    function stop() { window.clearInterval(timer); timer = null; }
    if (motion) stage.classList.add('armed');
    size(); window.addEventListener('resize', size);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);
    go(0, false);
    if (hasIO) {
      var io = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { go(cur, true); play(); } else stop();
      }, { threshold: 0.35 });
      io.observe(stage);
    }
    tabs.addEventListener('click', function (e) {
      var b = e.target.closest('.wkt-b'); if (!b) return;
      stop(); go(+b.getAttribute('data-wk'), true); track('weeks_tab', { month: cur + 1 });
    });
    stage.addEventListener('pointerenter', stop);
    stage.addEventListener('pointerleave', play);
  })();

  /* ---------- videos: every video is on the page; one plays with sound at a time ---------- */
  function playFilm(btn) {
    var box = btn.parentNode, fr = document.createElement('iframe');
    $$('.film iframe').forEach(function (o) {
      var ob = o.parentNode; o.remove();
      var pb = $('.film-play', ob); if (pb) pb.style.display = '';
    });
    fr.src = btn.getAttribute('data-film'); fr.title = btn.getAttribute('data-film-title') || 'Video';
    fr.allow = 'autoplay; fullscreen; picture-in-picture'; fr.setAttribute('allowfullscreen', '');
    btn.style.display = 'none'; box.appendChild(fr); watch(fr, true);
    if (music && music.isOn()) music.toggle();
  }
  $$('.film-play').forEach(function (b) { b.addEventListener('click', function () { playFilm(b); }); });
  /* the demo class starts by itself, muted, when the visitor reaches it */
  $$('.film[data-auto]').forEach(function (box) {
    if (!hasIO || reduce) return;
    var aio = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; aio.disconnect();
      if ($('iframe', box)) return;
      var fr = document.createElement('iframe');
      fr.src = box.getAttribute('data-auto'); fr.title = 'Demo class'; fr.allow = 'autoplay; fullscreen; picture-in-picture'; fr.setAttribute('allowfullscreen', '');
      var pb = $('.film-play', box); if (pb) pb.style.display = 'none';
      box.appendChild(fr); watch(fr, false);
    }, { threshold: 0.5 });
    aio.observe(box);
  });

  /* ---------- certificate gallery: arrows, tap to enlarge, live name ---------- */
  $$('.car').forEach(function (c) {
    var t = $('.car-track', c), prev = $('[data-dir="-1"]', c), next = $('[data-dir="1"]', c);
    if (!t || !prev || !next) return;
    function step() { var f = t.firstElementChild; return f ? f.getBoundingClientRect().width + 16 : 280; }
    function upd() { prev.disabled = t.scrollLeft < 4; next.disabled = t.scrollLeft + t.clientWidth > t.scrollWidth - 4; }
    prev.addEventListener('click', function () { t.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }); });
    next.addEventListener('click', function () { t.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }); });
    t.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); window.addEventListener('load', upd); upd();
  });
  root.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('[data-lb]') : null; if (!a) return;
    e.preventDefault();
    var im = $('img', a), src = im && im.src.indexOf('data:') === 0 ? im.src : a.href, alt = im ? im.alt : 'Certificate';
    var lb = el('div', 'lb'), big = document.createElement('img'), x = el('button', 'lb-x', '\u00D7');
    lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', alt);
    big.src = src; big.alt = alt; x.type = 'button'; x.setAttribute('aria-label', 'Close');
    lb.appendChild(big); lb.appendChild(x); root.appendChild(lb);
    window.requestAnimationFrame(function () { lb.classList.add('on'); });
    function close() { lb.remove(); document.removeEventListener('keydown', key); a.focus(); }
    function key(ev) { if (ev.key === 'Escape') close(); }
    lb.addEventListener('click', close); document.addEventListener('keydown', key); x.focus();
  });
  var nameIn = $('#pnx-name'), certNames = $$('[data-certname]'), named = false;
  var defaults = certNames.map(function (n) { return n.textContent; });
  function fitName() {
    $$('.certx-name').forEach(function (n) {
      n.style.fontSize = '';
      var box = n.clientWidth, size = parseFloat(window.getComputedStyle(n).fontSize), guard = 0;
      while (n.scrollWidth > box && size > 9 && guard++ < 40) { size -= 1; n.style.fontSize = size + 'px'; }
    });
  }
  $$('.certx').forEach(function (c) { ['contextmenu', 'dragstart', 'copy'].forEach(function (ev) { c.addEventListener(ev, function (e) { e.preventDefault(); }); }); });
  window.addEventListener('resize', fitName);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitName);
  if (nameIn) nameIn.addEventListener('input', function () {
    var v = nameIn.value.replace(/\s+/g, ' ').trim();
    certNames.forEach(function (n, i) { n.textContent = v || defaults[i]; });
    fitName();
    if (v && !named) { named = true; track('cert_name_typed'); }
  });

  /* ---------- condition finder: type a condition, see the techniques for it ---------- */
  var FD = {"t":{"MAI":["Maitland Mobilization","a","Graded joint mobilisation for pain and stiffness"],"MUL":["Mulligan MWM","a","Pain-free movement with a sustained glide"],"SNG":["SNAGs + NAGs","a","Spinal glides to restore neck and back movement"],"KAL":["Kaltenborn","a","Traction and glide mobilisation for stiff joints"],"MCK":["McKenzie (MDT)","a","Repeated movements to centralise pain"],"MEN":["Mennell","a","Joint-play techniques"],"OST":["Osteopathy","a","Osteopathic manual techniques"],"CHI":["Chiropractic","a","Manipulation techniques for joints"],"KKM":["KKMT","a","The KKMT manual therapy approach"],"MET":["MET","b","Muscle energy to lengthen tight muscles"],"MFR":["MFR","b","Myofascial release for tight fascia"],"ART":["ART","b","Active release for soft-tissue adhesions"],"PRT":["PRT","b","Positional release for tender points"],"IAS":["IASTM","b","Instrument-assisted soft-tissue mobilisation"],"TRP":["Trigger Point Therapy","b","Manual trigger-point release"],"SPM":["Sports Massage","b","Massage for recovery and muscle tone"],"DN":["Dry Needling","c","Needling to release trigger points"],"KT":["Kinesiology Taping","c","Elastic taping for support and pain relief"],"RT":["Rigid Taping","c","Rigid taping to protect and offload"],"ST":["Sports Taping","c","Taping for return to sport"],"AS":["Athletic Strapping","c","Strapping to protect joints in sport"],"PT":["Posture Taping","c","Taping to cue better posture"],"TENS":["TENS","d","Electrical stimulation for pain relief"],"IFT":["IFT","d","Interferential therapy for deeper pain"],"LAS":["LASER","d","Laser therapy for tissue healing"],"US":["Ultrasound","d","Therapeutic ultrasound for soft tissue"],"SW":["Shockwave","d","Shockwave for stubborn tendon pain"],"TE":["Therapeutic Exercise","e","Exercise prescription and progression"],"DOM":["DeLorme + Oxford + McQueen","e","Progressive strength-loading models"],"MC":["Motor Control","e","Motor control retraining"],"PRO":["Proprioception","e","Balance and joint-position training"],"NMR":["Neuromuscular Re-education","e","Neuromuscular re-education"],"GA":["Gait Analysis","e","Gait analysis and correction"],"ERG":["Ergonomics","e","Workstation and activity advice"],"ORT":["Orthotics","e","Orthotic and support prescription"],"RF":["Red-Flag Screening","f","Rule out serious pathology first"],"SPT":["Special Tests","f","Confirm the diagnosis with special tests"],"IMG":["X-ray + MRI + CT Reading","f","Read the X-ray, MRI or CT"],"PAL":["Surface Marking + Palpation","f","Locate the structure by palpation"],"BIO":["Biomechanics","f","Find the faulty movement pattern"]},"c":[["Frozen shoulder","SPT MAI MUL KAL MET US TE KT",15],["Rotator cuff tear","SPT IMG TE DOM MC KT IFT MFR",15],["Shoulder impingement","SPT MUL MFR TRP DN KT MC PT",10],["Shoulder instability","SPT PRO MC NMR TE RT DOM",12],["Biceps tendinopathy","SPT IAS DN US SW KT TE",8],["AC joint sprain","SPT IMG RT KT TENS TE MAI",8],["Scapular dyskinesis","BIO MC NMR MFR TRP PT TE",10],["Tennis elbow","SPT MUL IAS DN SW KT TE ERG",8],["Golfer’s elbow","SPT IAS DN SW US KT TE",8],["Carpal tunnel syndrome","SPT MFR US KT ERG ORT TE",8],["De Quervain’s tenosynovitis","SPT IAS US LAS KT ORT ERG",6],["Cubital tunnel syndrome","SPT MFR ART US ERG ORT TE",8],["Wrist sprain","SPT IMG MUL RT KT PRO TE",6],["Trigger finger","PAL IAS US LAS ORT TE",6],["Cervical spondylosis","RF IMG MAI SNG MET TENS TE ERG",10],["Cervical radiculopathy","RF SPT IMG MCK SNG TENS IFT PT",12],["Cervicogenic headache","RF SNG MAI TRP DN MET PT ERG",8],["Whiplash","RF IMG MAI MET MFR TENS MC PRO",10],["Low back pain","RF MCK MAI MET DN IFT MC ERG",10],["Lumbar disc herniation","RF IMG MCK MAI IFT TENS MC ERG",12],["Sciatica","RF SPT MCK DN MFR MET TRP IFT",10],["Lumbar spondylosis","RF IMG MAI MET IFT TE MC ERG",10],["Spondylolisthesis","RF IMG MC TE NMR PT ERG KT",12],["SI joint dysfunction","SPT MET MUL CHI DN KT MC",8],["Postural kyphosis","BIO PT MFR MET MC TE ERG",10],["Hip osteoarthritis","IMG MAI MUL KAL TE DOM GA TENS",12],["Hip impingement (FAI)","SPT IMG MUL MFR MC TE GA",10],["Greater trochanteric pain","SPT DN IAS SW MFR TE GA",8],["Piriformis syndrome","SPT DN TRP MET MFR PRT US",8],["Hip flexor strain","SPT MET IAS SPM KT TE DOM",6],["Groin strain","SPT MET IAS SPM AS TE DOM",8],["Knee osteoarthritis","IMG MAI MUL KT TENS TE DOM GA",12],["ACL injury","SPT IMG PRO NMR DOM KT AS GA",15],["PCL injury","SPT IMG DOM PRO NMR RT TE",15],["MCL sprain","SPT RT KT US PRO TE DOM",10],["Meniscus tear","SPT IMG MUL KT PRO TE DOM",12],["Patellofemoral pain","BIO SPT RT KT MFR MC TE ORT",10],["Patellar tendinopathy","SPT IAS DN SW KT TE DOM",10],["IT band syndrome","SPT MFR IAS DN SPM KT GA",8],["Ankle sprain","SPT IMG MUL RT AS PRO NMR KT",8],["Plantar fasciitis","PAL IAS DN SW KT ORT MFR TE",8],["Achilles tendinopathy","SPT IAS DN SW KT TE DOM GA",10],["Flat foot","BIO GA ORT KT MC TE",8],["Shin splints","BIO GA IAS DN SPM KT ORT",8],["Hallux valgus","IMG MUL KT ORT TE GA",6],["Total knee replacement","IMG MAI NMR DOM TENS GA TE KT",20],["Total hip replacement","IMG NMR DOM GA TE PRO TENS",20],["ACL reconstruction","PRO NMR DOM MC KT GA TE IFT",24],["Rotator cuff repair","MAI MC NMR DOM TE KT IFT",24],["Spinal fusion","RF IMG MC NMR TE ERG TENS GA",20],["Chronic pain","RF TENS IFT DN MFR TE MC ERG",12],["Tendinopathy","SPT IAS DN SW DOM TE KT",10],["Myofascial trigger points","PAL TRP DN MFR PRT MET IAS LAS",6],["Sports injuries","SPT ST AS SPM IAS PRO DOM GA",10],["Work-related neck + back pain","ERG PT MET MFR TRP MC TENS",8],["Repetitive strain injury","ERG IAS MFR ART KT US TE",8],["Postural dysfunction","BIO PT MC MFR MET ERG TE",10]],"a":{"slip disc":"Lumbar disc herniation","slipped disc":"Lumbar disc herniation","pivd":"Lumbar disc herniation","disc bulge":"Lumbar disc herniation","back pain":"Low back pain","lbp":"Low back pain","neck pain":"Cervical spondylosis","cervical":"Cervical spondylosis","heel pain":"Plantar fasciitis","knee oa":"Knee osteoarthritis","knee pain":"Knee osteoarthritis","oa knee":"Knee osteoarthritis","tkr":"Total knee replacement","thr":"Total hip replacement","adhesive capsulitis":"Frozen shoulder","shoulder pain":"Shoulder impingement","lateral epicondylitis":"Tennis elbow","medial epicondylitis":"Golfer’s elbow","pfps":"Patellofemoral pain","runner":"IT band syndrome","jumper":"Patellar tendinopathy","trigger point":"Myofascial trigger points","posture":"Postural dysfunction","headache":"Cervicogenic headache","si joint":"SI joint dysfunction","flat feet":"Flat foot","bunion":"Hallux valgus","rsi":"Repetitive strain injury","acl":"ACL injury"},"fees":[500,700,900,1200],"fee":700};
  (function () {
    var inp = $('#pnx-fd-in'), res = $('#pnx-fd-res'), sug = $('#pnx-fd-sug'), go = $('#pnx-fd-go'); if (!FD || !inp || !res) return;
    var norm = function (t) { return String(t).toLowerCase().replace(/[\u2019']/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); };
    var names = FD.c.map(function (c) { return c[0]; });
    var fee = FD.fee, sess = 10, cur = '';
    function matches(q) {
      q = norm(q); if (!q) return [];
      var out = [];
      Object.keys(FD.a).forEach(function (k) { if (q.indexOf(norm(k)) > -1 || (q.length > 2 && norm(k).indexOf(q) === 0)) { if (out.indexOf(FD.a[k]) < 0) out.push(FD.a[k]); } });
      names.forEach(function (n) { var m = norm(n); if ((m.indexOf(q) > -1 || q.indexOf(m) > -1) && out.indexOf(n) < 0) out.push(n); });
      if (!out.length) { var words = q.split(' ').filter(function (w) { return w.length > 3; }); names.forEach(function (n) { var m = norm(n); if (words.some(function (w) { return m.indexOf(w) > -1; }) && out.indexOf(n) < 0) out.push(n); }); }
      return out;
    }
    var STAGES = [['Assess', 'f'], ['Treat', 'abcd'], ['Rehab', 'e']];
    function show(name) {
      var row = FD.c.filter(function (c) { return c[0] === name; })[0]; if (!row) return;
      var keys = row[1].split(' '), n = 0; cur = name; sess = row[2];
      res.textContent = '';
      res.appendChild(el('p', 'fd-k', name));
      res.appendChild(el('h3', '', keys.length + ' techniques you will use \u00B7 all in this fellowship'));
      var plan = el('div', 'fd-plan');
      STAGES.forEach(function (st) {
        var mine = keys.filter(function (k) { return st[1].indexOf(FD.t[k][1]) > -1; }); if (!mine.length) return;
        var col = el('div', mine.length > 3 ? 'fd-st fd-wide' : 'fd-st'); col.appendChild(el('p', 'fd-sn', st[0]));
        var ul = el('ul', 'fd-t');
        mine.forEach(function (k) { var t = FD.t[k], li = el('li'); li.style.animationDelay = (n++ * 90) + 'ms'; li.appendChild(el('b', '', t[0])); li.appendChild(el('span', '', t[2])); ul.appendChild(li); });
        col.appendChild(ul); plan.appendChild(col);
      });
      res.appendChild(plan);
      var roi = el('div', 'fd-roi');
      roi.appendChild(el('p', 'fd-rk', 'Your return on this investment'));
      var ctl = el('div', 'fd-ctl');
      var f = el('div', 'fd-fee'); f.appendChild(el('span', '', 'Your fee per session'));
      FD.fees.forEach(function (v) { var b = el('button', '', inr(v)); b.type = 'button'; b.setAttribute('data-fee', v); b.setAttribute('aria-pressed', v === fee ? 'true' : 'false'); f.appendChild(b); });
      var sp = el('div', 'fd-ses'); sp.appendChild(el('span', '', 'Sessions for one patient'));
      var minus = el('button', '', '\u2212'); minus.type = 'button'; minus.setAttribute('data-ses', '-1'); minus.setAttribute('aria-label', 'Fewer sessions');
      var plus = el('button', '', '+'); plus.type = 'button'; plus.setAttribute('data-ses', '1'); plus.setAttribute('aria-label', 'More sessions');
      sp.appendChild(minus); sp.appendChild(el('b', 'fd-sv', '')); sp.appendChild(plus);
      ctl.appendChild(f); ctl.appendChild(sp); roi.appendChild(ctl);
      var rows = el('ul', 'fd-rows');
      [['fd-r1', 'One patient'], ['fd-r5', '5 patients'], ['fd-r10', '10 patients']].forEach(function (r) { var li = el('li'); li.appendChild(el('span', '', r[1])); li.appendChild(el('b', r[0], '')); rows.appendChild(li); });
      roi.appendChild(rows);
      roi.appendChild(el('p', 'fd-big', ''));
      roi.appendChild(el('p', 'fd-note', 'Example only, not a promise. Set your own fee and sessions.'));
      res.appendChild(roi);
      var cta = el('p', 'fd-cta'); cta.appendChild(el('b', '', 'So what are you waiting for?'));
      var btn = el('button', 'btn btn-a', 'Invest with ' + V.down + ' today'); btn.type = 'button'; btn.setAttribute('data-pay', ''); btn.setAttribute('data-plan', 'emi'); btn.setAttribute('data-cta', 'finder_invest'); cta.appendChild(btn);
      res.appendChild(cta);
      calc();
      res.hidden = false; sug.hidden = true; restart(res, 'in');
      track('finder_result', { condition: name });
    }
    function calc() {
      var one = fee * sess, need = Math.ceil(CONFIG.fee / one);
      $('.fd-sv', res).textContent = String(sess);
      $('.fd-r1', res).textContent = sess + ' \u00D7 ' + inr(fee) + ' = ' + inr(one);
      $('.fd-r5', res).textContent = inr(one * 5);
      $('.fd-r10', res).textContent = inr(one * 10);
      $('.fd-big', res).textContent = 'With ' + need + (need === 1 ? ' patient' : ' patients') + ' like this, you recover the ' + V.fee + ' you invested.';
      $$('[data-fee]', res).forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-fee') === fee ? 'true' : 'false'); });
    }
    res.addEventListener('click', function (e) {
      var b = e.target.closest('[data-fee]'), c = e.target.closest('[data-ses]');
      if (b) { fee = +b.getAttribute('data-fee'); calc(); track('finder_fee', { fee: fee }); }
      if (c) { sess = Math.max(1, Math.min(60, sess + (+c.getAttribute('data-ses')))); calc(); }
    });
    function miss(q) {
      res.textContent = '';
      res.appendChild(el('p', 'fd-k', 'No exact match for \u201C' + q + '\u201D'));
      var p = el('p', 'fd-miss', 'Pick the closest condition from the list below, or ask a counsellor which techniques apply. ');
      var w = el('a', 'lnk', 'Ask on WhatsApp'); w.href = 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent('Hi, does the PGCOPR fellowship cover ' + q + '?'); w.target = '_blank'; w.rel = 'noopener'; w.setAttribute('data-cta', 'finder_whatsapp');
      p.appendChild(w); res.appendChild(p); res.hidden = false; sug.hidden = true;
      track('finder_miss');
    }
    function suggest() {
      var m = matches(inp.value).slice(0, 6); sug.textContent = '';
      m.forEach(function (n) { var b = el('button', '', n); b.type = 'button'; b.setAttribute('data-fd', ''); sug.appendChild(b); });
      sug.hidden = !m.length;
    }
    function run() { var q = inp.value.trim(); if (!q) { inp.focus(); return; } var m = matches(q); if (m.length) { inp.value = m[0]; show(m[0]); } else miss(q); }
    inp.addEventListener('input', suggest);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); run(); } });
    go.addEventListener('click', run);
    root.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-fd]') : null; if (!b) return;
      inp.value = b.textContent; show(b.textContent);
      if (!b.closest('#pnx-fd')) $('#pnx-fd').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    });
  })();

  /* ---------- soft background music: off until the visitor taps the note button ---------- */
  var music = (function () {
    var AC = window.AudioContext || window.webkitAudioContext, btn = $('#pnx-mus');
    if (!CONFIG.music || !AC || !btn) return null;
    btn.hidden = false;
    var ctx, master, timer, on = false, step = 0;
    var CH = [[261.63, 329.63, 392.00, 493.88], [220.00, 261.63, 329.63, 392.00], [174.61, 220.00, 261.63, 329.63], [196.00, 246.94, 293.66, 392.00]], PAT = [0, 1, 2, 3, 2, 1, 2, 3];
    function note(f, t, v) {
      var o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), g2 = ctx.createGain();
      o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = f; o2.frequency.value = f * 2; g2.gain.value = 0.1;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0006, t + 3.4);
      o.connect(g); o2.connect(g2); g2.connect(g); g.connect(master); o.start(t); o2.start(t); o.stop(t + 3.5); o2.stop(t + 3.5);
    }
    function tick() {
      var t = ctx.currentTime + 0.06, ch = CH[Math.floor(step / 8) % CH.length], i = step % 8;
      note(ch[PAT[i]] * (i === 3 ? 2 : 1), t, 0.1); if (i === 0) note(ch[0] / 2, t, 0.12); step++;
    }
    function toggle() {
      on = !on;
      if (on) {
        if (!ctx) { ctx = new AC(); var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800; master = ctx.createGain(); master.gain.value = 0.0001; master.connect(lp); lp.connect(ctx.destination); }
        if (ctx.resume) ctx.resume();
        master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(master.gain.value, ctx.currentTime); master.gain.linearRampToValueAtTime(0.55, ctx.currentTime + 1.5);
        tick(); timer = window.setInterval(tick, 520);
      } else {
        window.clearInterval(timer);
        master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(master.gain.value, ctx.currentTime); master.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
      }
      btn.setAttribute('aria-pressed', on ? 'true' : 'false'); btn.classList.toggle('on', on);
      btn.setAttribute('aria-label', on ? 'Stop background music' : 'Play soft background music');
    }
    var wanted = true;
    btn.addEventListener('click', function () { wanted = !on; toggle(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden && on) toggle(); });
    function first(e) {
      ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (ev) { document.removeEventListener(ev, first, true); });
      if (!wanted || on) return;
      if (e && e.target && e.target.closest && e.target.closest('.mus, .snd, .film-play, iframe')) return;
      toggle();
    }
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, first, true); });
    return { toggle: toggle, isOn: function () { return on; } };
  })();

  /* ---------- payment: one plan state shared by the fees section, the always-on bar and the payment sheet ---------- */
  var plan = 'emi', tl = $('#pnx-tl'), sheet = $('#pnx-sheet'), lastFocus = null;
  function setPlan(p, silent) {
    plan = p === 'full' ? 'full' : 'emi';
    $$('input[name="pnx-plan"], input[name="pnx-plan-s"]').forEach(function (r) { r.checked = r.value === plan; });
    var isEmi = plan === 'emi', booksIn = !isEmi || CONFIG.booksOnEmi;
    $('#pnx-sum-amt').textContent = isEmi ? V.down : V.onetime;
    $('#pnx-sum-then').textContent = isEmi ? '\u2192 ' + V.emi + '/month \u00D7 ' + V.months + ', after approval' : '\u2713 Nothing more to pay';
    $$('[data-emi-only]').forEach(function (n) { n.hidden = !isEmi; });
    $('#pnx-sum-total').textContent = isEmi ? inr(emiTotal) : V.onetime;
    $('#pnx-sum-save').textContent = isEmi ? '\u2013' : V.save + ' (' + V.pct + '% off)';
    var sumB = $('#pnx-sum-books'); if (sumB) sumB.textContent = booksIn ? 'Free, worth ' + V.books : 'Not included';
    $('#pnx-tl-a').textContent = 'Today ' + (isEmi ? V.down : V.onetime);
    $('#pnx-tl-b').textContent = isEmi ? 'Month ' + V.months : 'Fully paid';
    $$('[data-checkout]').forEach(function (b) { b.textContent = isEmi ? 'Register with ' + V.down : 'Pay ' + V.onetime + ' once'; });
    if (tl) {
      tl.textContent = ''; tl.classList.toggle('full', !isEmi);
      for (var i = 0, n = isEmi ? CONFIG.emiMonths + 1 : 1; i < n; i++) { var s = document.createElement('i'); s.style.animationDelay = (i * 35) + 'ms'; tl.appendChild(s); }
    }
    if (!silent) track('plan_selected', { plan: plan });
  }
  $$('input[name="pnx-plan"], input[name="pnx-plan-s"]').forEach(function (r) { r.addEventListener('change', function () { if (r.checked) setPlan(r.value); }); });
  function openSheet(p) {
    if (p) setPlan(p, true);
    lastFocus = document.activeElement; sheet.hidden = false;
    window.requestAnimationFrame(function () { sheet.classList.add('on'); });
    document.documentElement.style.overflow = 'hidden';
    var x = $('[data-sheet-close]', sheet); if (x) x.focus();
    track('pay_sheet_open', { plan: plan });
  }
  function closeSheet() {
    sheet.classList.remove('on'); document.documentElement.style.overflow = '';
    window.setTimeout(function () { sheet.hidden = true; }, 260);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  root.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    var b = e.target.closest('[data-pay]');
    if (b) { e.preventDefault(); openSheet(b.getAttribute('data-plan')); return; }
    if (e.target.closest('[data-sheet-close]') || e.target === sheet) { closeSheet(); return; }
    if (e.target.closest('[data-checkout]')) checkout();
  });
  var terms = $('#pnx-terms');
  function closeTerms() { terms.classList.remove('on'); window.setTimeout(function () { terms.hidden = true; }, 260); if (sheet.hidden) document.documentElement.style.overflow = ''; }
  root.addEventListener('click', function (e) {
    if (!e.target.closest || !terms) return;
    if (e.target.closest('[data-terms]')) { terms.hidden = false; window.requestAnimationFrame(function () { terms.classList.add('on'); }); document.documentElement.style.overflow = 'hidden'; var x = $('[data-terms-close]', terms); if (x) x.focus(); return; }
    if (e.target.closest('[data-terms-close]') || e.target === terms) closeTerms();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (terms && !terms.hidden) closeTerms(); else if (sheet && !sheet.hidden) closeSheet();
  });
  function graphyBuy(pid) {
    if (!pid) return false;
    var b = document.querySelector('.plan-enroll-btn[data-pid="' + pid + '"]') || document.querySelector('.buyBtn[data-pid="' + pid + '"]');
    if (!b) return false;
    b.click(); return true;
  }
  function whatsapp(text) { window.open('https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(text), '_blank', 'noopener'); }
  function checkout() {
    track('checkout_start', { plan: plan, value: plan === 'emi' ? CONFIG.downPayment : oneTime, currency: 'INR' });
    if (sheet && !sheet.hidden) closeSheet();
    if (plan === 'emi') {
      if (CONFIG.emiCheckoutUrl) { window.location.href = CONFIG.emiCheckoutUrl; return; }
      if (graphyBuy(CONFIG.emiPlanPid)) return;
      whatsapp('Hi, I want to book the PGCOPR fellowship with ' + V.down + ' and pay the rest in ' + V.months + ' EMIs of ' + V.emi + '.');
    } else {
      if (graphyBuy(CONFIG.fullPlanPid)) return;
      whatsapp('Hi, I want to enrol in the PGCOPR fellowship with one-time payment of ' + V.onetime + ' (' + V.pct + '% off).');
    }
  }

  /* ---------- image fallbacks ---------- */
  $$('img[data-fb]').forEach(function (img) {
    function fail() { if (img.getAttribute('data-fb') === 'parent' && img.parentNode) img.parentNode.style.display = 'none'; else img.style.display = 'none'; }
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('loading') !== 'lazy') fail(); else img.addEventListener('error', fail);
  });

  /* ---------- the payment bar leaves room for the site's chat bubble on phones ---------- */
  var bar = $('#pnx-bar');
  (function () {
    if (!bar) return;
    var hero = $('.hero'), was = null;
    function look() {
      var h = hero ? hero.offsetTop + hero.offsetHeight * 0.55 : 400, off = window.pageYOffset < h;
      if (off !== was) { was = off; bar.classList.toggle('off', off); }
    }
    look(); window.addEventListener('scroll', look, { passive: true }); window.addEventListener('resize', look);
  })();
  if (bar && document.querySelector('[id*="avatar-widget-root"],[class*="avatar-widget-root"]')) bar.classList.add('has-chat');

  /* ---------- scroll depth by section, for Clarity and GA4 funnels ---------- */
  if (hasIO) {
    var seen = {};
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting && !seen[e.target.id]) { seen[e.target.id] = 1; track('section_view', { section: e.target.id.replace('pnx-', '') }); } });
    }, { threshold: 0.15 });
    $$('section[id]').forEach(function (s) { so.observe(s); });
  }

  setPlan('emi', true);
  onScroll();

}
var pnxTries=0;
(function pnxBoot(){
  if(document.getElementById('pnx')){pnxStart();return;}
  if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',pnxBoot);return;}
  if(++pnxTries<60)setTimeout(pnxBoot,250);
})();
})();