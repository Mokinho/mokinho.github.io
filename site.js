(function () {
  var doc = document.documentElement;
  doc.classList.add('js');

  // Preloader: wipe the logo in, hold, then zoom through the white badge into the page
  var pl = document.getElementById('preloader');
  if (pl && pl.animate && !doc.classList.contains('pl-skip')) {
    try { sessionStorage.setItem('pl-seen', '1'); } catch (e) {}
    doc.classList.add('is-loading');
    var logo = pl.querySelector('.pl-logo');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var finish = function () { pl.classList.add('is-done'); doc.classList.remove('is-loading'); };
    var play = function () {
      if (play.done) return; play.done = true;
      if (reduce) {
        logo.style.clipPath = 'none';
        logo.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, fill: 'both' });
        pl.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, delay: 900, fill: 'forwards' }).onfinish = finish;
        return;
      }
      var expoInOut = 'cubic-bezier(.87, 0, .13, 1)';  // AE exponential in-out
      // 1. diagonal wipe + settle
      logo.animate([
        { clipPath: 'polygon(0 0, 0 0, -20% 100%, -20% 100%)', transform: 'scale(.86) translateY(18px)', opacity: .4 },
        { clipPath: 'polygon(0 0, 120% 0, 100% 100%, -20% 100%)', transform: 'scale(1) translateY(0)', opacity: 1 }
      ], { duration: 1100, easing: 'cubic-bezier(.65, 0, .35, 1)', fill: 'forwards' });
      // 2. anticipation, then 3. dive into the white
      var dive = logo.animate([
        { transform: 'scale(1)', offset: 0 },
        { transform: 'scale(.94)', offset: .22, easing: expoInOut },
        { transform: 'scale(22)', offset: 1 }
      ], { duration: 1300, delay: 1550, easing: 'cubic-bezier(.45, 0, .55, 1)', fill: 'forwards' });
      // 4. white fills the screen, fade the layer away to reveal the page
      pl.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: 2650, easing: 'ease-out', fill: 'forwards' }).onfinish = finish;
    };
    if (logo.complete && logo.naturalWidth) play();
    else { logo.addEventListener('load', play); logo.addEventListener('error', finish); setTimeout(function () { if (!play.done) { play.done = true; finish(); } }, 4000); }
  }

  // Fade sections in as they enter the viewport
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }

  // Mobile menu
  var toggle = document.querySelector('.gn-toggle');
  var links = document.getElementById('gn-links');
  if (toggle && links) {
    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      links.classList.toggle('open', open);
    };
    toggle.addEventListener('click', function () { setOpen(toggle.getAttribute('aria-expanded') !== 'true'); });
    links.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  }

  // Tab icon: crop the FAIQ wordmark out of the white badge artwork
  var iconLink = document.querySelector('link[rel="icon"]');
  if (iconLink) {
    var src = new Image();
    src.onload = function () {
      var S = 64, c = document.createElement('canvas'); c.width = c.height = S;
      var g = c.getContext('2d');
      g.fillStyle = '#fff';
      if (g.roundRect) { g.beginPath(); g.roundRect(0, 0, S, S, 14); g.fill(); } else { g.fillRect(0, 0, S, S); }
      var sx = 325, sy = 476, sw = 792, sh = 181, dw = 54, dh = dw * sh / sw;
      g.drawImage(src, sx, sy, sw, sh, (S - dw) / 2, (S - dh) / 2, dw, dh);
      try { iconLink.href = c.toDataURL('image/png'); } catch (e) {}
    };
    src.src = 'assets/opt/brand-icon.webp';
  }

  // Only one FAQ open at a time
  var faqs = document.querySelectorAll('.faq details');
  faqs.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) faqs.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });
})();

/* Client logos: 3-row looping carousel on mobile (built from the same list) */
(function () {
  var list = document.querySelector('.logos');
  if (!list) return;
  var items = Array.prototype.slice.call(list.children);
  var wrap = document.createElement('div');
  wrap.className = 'logo-marquee';
  wrap.setAttribute('aria-hidden', 'true');
  var rows = 3, per = Math.ceil(items.length / rows);
  for (var r = 0; r < rows; r++) {
    var group = items.slice(r * per, (r + 1) * per);
    if (!group.length) continue;
    var row = document.createElement('div');
    row.className = 'lm-row' + (r % 2 ? ' lm-rev' : '');
    var track = document.createElement('div');
    track.className = 'lm-track';
    track.style.setProperty('--lm-dur', (group.length * 4.5) + 's');
    for (var k = 0; k < 2; k++) {
      group.forEach(function (li) {
        var c = li.cloneNode(true);
        c.querySelectorAll('img').forEach(function (img) { img.alt = ''; img.loading = 'eager'; });
        track.appendChild(c);
      });
    }
    row.appendChild(track);
    wrap.appendChild(row);
  }
  list.parentNode.insertBefore(wrap, list.nextSibling);
})();

/* Contact finder: a few quick questions, then the right next step */
(function () {
  var box = document.getElementById('finder');
  if (!box) return;
  var EMAIL = 'muhammadfaiqzharfan.johari@gmail.com';
  var WA = '60196369900';
  var CV = 'assets/%5Bnew%5D%20Muhammad_Faiq_Zharfan_Johari_CV.pdf';
  var LI = 'https://www.linkedin.com/in/muhammadfaiqzharfanjohari1997/';

  function mail(subject, body) { return 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body); }
  function wa(text) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text); }

  var needs = {
    site:  { label: 'A new website or redesign', short: 'a new website or redesign' },
    shop:  { label: 'A WooCommerce online store', short: 'a WooCommerce online store' },
    fix:   { label: 'Speed, security or SEO fixes', short: 'speed, security or SEO fixes' },
    care:  { label: 'Ongoing maintenance & hosting', short: 'ongoing website maintenance and hosting' }
  };

  var Q = {
    start: { title: 'What brings you here?', opts: [
      { b: 'I’m hiring', s: 'Recruiter or hiring manager', go: 'hire' },
      { b: 'I need help with a website', s: 'Business, agency or project owner', go: 'need' },
      { b: 'Just looking around', s: 'Curious, or a fellow developer', go: 'browse' }
    ]},
    hire: { title: 'What would be most useful?', opts: [
      { b: 'Read the full CV', s: 'Two pages, experience and results', end: 'cv' },
      { b: 'Arrange an interview', s: 'Email or WhatsApp', go: 'hireHow' },
      { b: 'Connect on LinkedIn', s: 'See my profile and network', end: 'linkedin' }
    ]},
    hireHow: { title: 'How should we talk?', opts: [
      { b: 'Email', s: 'Subject and message filled in for you', end: 'hireEmail' },
      { b: 'WhatsApp', s: 'Quick message, filled in for you', end: 'hireWa' }
    ]},
    need: { title: 'What do you need?', opts: Object.keys(needs).map(function (k) { return { b: needs[k].label, go: 'needHow', set: k }; }) },
    needHow: { title: 'How should I get back to you?', opts: [
      { b: 'Email', s: 'Best for a detailed brief', end: 'needEmail' },
      { b: 'WhatsApp', s: 'Best for a quick chat', end: 'needWa' }
    ]},
    browse: { title: 'What would you like to see?', opts: [
      { b: 'Selected work', s: 'Case studies and client projects', end: 'work' },
      { b: 'The 3D portfolio', s: 'Drive through it with Three.js', end: 'drive' },
      { b: 'Connect on LinkedIn', s: 'Say hello', end: 'linkedin' }
    ]}
  };

  function result(key, need) {
    var n = needs[need] || needs.site;
    switch (key) {
      case 'cv': return { h: 'Here’s my full CV.', p: 'Experience, results and selected projects on two pages.', a: [{ t: 'View full CV', href: CV, ext: 1 }, { t: 'Email me', href: mail('Senior WordPress / PHP Developer role', 'Hi Faiq,\n\nI read your CV and would like to talk about a role.\n\nCompany:\nRole:\nBest time to talk:\n\nThanks,\n'), sec: 1 }] };
      case 'linkedin': return { h: 'Let’s connect on LinkedIn.', p: 'Send me a request and a short note.', a: [{ t: 'Open LinkedIn', href: LI, ext: 1 }] };
      case 'hireEmail':
        var hs = 'Interview — Senior WordPress / PHP Developer';
        return { h: 'Your email is ready.', p: 'It opens in your mail app with everything filled in. Just add your details and send.', subj: hs, a: [{ t: 'Open email', href: mail(hs, 'Hi Faiq,\n\nI came across your portfolio and would like to arrange an interview.\n\nCompany:\nRole:\nPreferred dates and times:\n\nThanks,\n') }, { t: 'View full CV', href: CV, ext: 1, sec: 1 }] };
      case 'hireWa': return { h: 'Your WhatsApp message is ready.', p: 'It opens WhatsApp with a message filled in, ready to send.', a: [{ t: 'Open WhatsApp', href: wa('Hi Faiq, I saw your portfolio and would like to arrange an interview for a WordPress / PHP role.'), ext: 1 }, { t: 'View full CV', href: CV, ext: 1, sec: 1 }] };
      case 'needEmail':
        var ns = 'Project enquiry — ' + n.label;
        return { h: 'Your email is ready.', p: 'It opens in your mail app with the subject and a short brief filled in. Add a few details and send.', subj: ns, a: [{ t: 'Open email', href: mail(ns, 'Hi Faiq,\n\nI’m looking for help with ' + n.short + '.\n\nCompany / current website:\nWhat I need:\nTimeline:\nBudget range:\n\nThanks,\n') }, { t: 'See selected work', href: '#work', sec: 1 }] };
      case 'needWa': return { h: 'Your WhatsApp message is ready.', p: 'It opens WhatsApp with a message filled in, ready to send.', a: [{ t: 'Open WhatsApp', href: wa('Hi Faiq, I found your portfolio. I’m looking for help with ' + n.short + '.'), ext: 1 }, { t: 'See selected work', href: '#work', sec: 1 }] };
      case 'work': return { h: 'Take a look at my work.', p: 'Case studies from Yokohama Tyre, Sterrific and more.', a: [{ t: 'See selected work', href: '#work' }] };
      case 'drive': return { h: 'Take it for a drive.', p: 'A 3D portfolio built with Three.js. Keyboard or touch.', a: [{ t: 'Open 3D portfolio', href: 'faiqzharfan/', ext: 1 }] };
    }
  }

  var trail = [], need = null;
  function esc(t) { return t.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function meta(stepNo) {
    var dots = '';
    for (var i = 1; i <= 3; i++) dots += '<i class="' + (i <= stepNo ? 'on' : '') + '"></i>';
    return '<div class="finder-meta">' + (trail.length ? '<button type="button" class="finder-back">‹ Back</button>' : '<span>A few quick questions</span>') + '<span class="finder-dots" aria-hidden="true">' + dots + '</span></div>';
  }
  function focusFirst() { var f = box.querySelector('h3'); if (f) { f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); } }
  function show(id, moveFocus) {
    var q = Q[id];
    box.innerHTML = '<div class="finder-step">' + meta(trail.length + 1) + '<h3>' + q.title + '</h3><div class="finder-opts">' +
      q.opts.map(function (o, i) { return '<button type="button" class="finder-opt" data-i="' + i + '"><span><b>' + esc(o.b) + '</b>' + (o.s ? '<small>' + esc(o.s) + '</small>' : '') + '</span></button>'; }).join('') + '</div></div>';
    box.querySelectorAll('.finder-opt').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var o = q.opts[+btn.getAttribute('data-i')];
        if (o.set) need = o.set;
        trail.push(id);
        if (o.go) show(o.go, true); else end(o.end);
      });
    });
    bindBack();
    if (moveFocus) focusFirst();
  }
  function end(key) {
    var r = result(key, need);
    box.innerHTML = '<div class="finder-step">' + meta(3) + '<div class="finder-result"><p class="eyebrow">Your next step</p><h3>' + r.h + '</h3><p>' + r.p + '</p>' +
      (r.subj ? '<div class="finder-preview"><strong>To:</strong> ' + EMAIL + '<br><strong>Subject:</strong> ' + esc(r.subj) + '</div>' : '') +
      '<div class="cta-row">' + r.a.map(function (a) { return '<a class="' + (a.sec ? 'link-chevron' : 'button') + '" href="' + a.href + '"' + (a.ext ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + a.t + '</a>'; }).join('') +
      '</div></div><p style="margin-top:18px"><button type="button" class="finder-back finder-restart">Start over</button></p></div>';
    box.querySelector('.finder-restart').addEventListener('click', function () { trail = []; need = null; show('start', true); });
    bindBack();
    focusFirst();
  }
  function bindBack() {
    var b = box.querySelector('.finder-meta .finder-back');
    if (b) b.addEventListener('click', function () { show(trail.pop(), true); });
  }
  show('start', false);
})();

/* More projects: slider arrows */
(function () {
  document.querySelectorAll('.rail-group').forEach(function (g) {
    var rail = g.querySelector('.rail');
    var prev = g.querySelector('.rail-btn[data-dir="-1"]');
    var next = g.querySelector('.rail-btn[data-dir="1"]');
    if (!rail || !prev || !next) return;
    function step() { var c = rail.querySelector('.card'); return c ? (c.getBoundingClientRect().width + 20) * Math.max(1, Math.floor(rail.clientWidth / (c.getBoundingClientRect().width + 20)) - 1) : rail.clientWidth * 0.8; }
    function update() {
      var max = rail.scrollWidth - rail.clientWidth - 2;
      prev.disabled = rail.scrollLeft <= 2;
      next.disabled = rail.scrollLeft >= max;
    }
    prev.addEventListener('click', function () { rail.scrollBy({ left: -step() }); });
    next.addEventListener('click', function () { rail.scrollBy({ left: step() }); });
    rail.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });
})();
