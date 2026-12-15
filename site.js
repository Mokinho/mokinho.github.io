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

  // Stagger: number the items in each list so they flow in one after another
  document.querySelectorAll('.milestones, .timeline, .rail').forEach(function (list) {
    var n = 0;
    Array.prototype.forEach.call(list.children, function (el) { el.style.setProperty('--i', Math.min(n++, 6)); });
  });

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

  // Dark mode: button in the nav, choice remembered, new theme grows out of the button
  var themeBtn = document.querySelector('.gn-theme');
  if (themeBtn) {
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    var syncBtn = function () {
      var dark = doc.getAttribute('data-theme') === 'dark';
      themeBtn.setAttribute('aria-pressed', String(dark));
      themeBtn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
      if (metaTheme) metaTheme.content = dark ? '#000000' : '#ffffff';
    };
    var applyTheme = function (dark) {
      if (dark) doc.setAttribute('data-theme', 'dark'); else doc.removeAttribute('data-theme');
      try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
      syncBtn();
    };
    syncBtn();
    themeBtn.addEventListener('click', function () {
      var dark = doc.getAttribute('data-theme') !== 'dark';
      var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!document.startViewTransition || still) { applyTheme(dark); return; }
      var r = themeBtn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      doc.style.setProperty('--vt-x', x + 'px'); doc.style.setProperty('--vt-y', y + 'px');
      doc.style.setProperty('--vt-r', Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 'px');
      doc.classList.add('vt-theme');
      var t = document.startViewTransition(function () { applyTheme(dark); });
      t.finished.finally(function () { doc.classList.remove('vt-theme'); });
    });
  }


  // Project details: each card opens a panel; the screenshot grows from the card into it
  var HL = {
    'UoSM Official Website': ['Published 7 new programme pages on the Drupal site', 'All 18 taught programme pages send applicants straight to the application form'],
    'UoSM Intake Landing Page': ['Rebuilt as a custom block theme with no page builder', 'Hardened with two-factor login and security monitoring'],
    'Endona': ['Full rebuild from staging to launch, plus a second redesign', 'Online payments connected through Billplz', 'Moved to the client’s own server with no downtime: 33 of 33 pages matched', 'Page load time cut from 2–4.5 s to 1.5–2.5 s'],
    'IKAN Glamp': ['Found and fixed the root cause of double bookings', 'Abandoned orders now release their tent automatically within 15 minutes', 'A daily check flags any paid order without a booking'],
    '21st Century Products': ['Monthly updates since March 2025, with WordPress, theme and plugins kept current', 'Answered a critical PHP vulnerability question in 20 minutes'],
    'Audio Perfectionist': ['32 plugins and the theme updated in one round', 'Every brand link audited and fixed within 3 hours of the report', 'Closed a bot sign-up route and added reCAPTCHA'],
    'UA Aerospace': ['Same-day fixes when Cloudflare blocked visitors', 'Weekly maintenance runs with a PDF report each time'],
    'Yokohama Tyre Malaysia': ['139 indexable tyre-finder filter pages and 113 dealer pages', 'Staging-to-live migration']
  };
  var cards = document.querySelectorAll('.rail > .card');
  if (cards.length && window.HTMLDialogElement) {
    var pd = document.createElement('dialog');
    pd.className = 'pd'; pd.setAttribute('aria-labelledby', 'pd-title');
    pd.innerHTML = '<button class="pd-close" type="button" aria-label="Close">×</button><div class="pd-scroll"><figure><img alt=""></figure><div class="pd-body"><p class="pd-cat"></p><h2 id="pd-title"></h2><p class="pd-desc"></p><ul class="pd-hl"></ul><ul class="pd-tags"></ul><div class="cta-row pd-cta"></div></div></div>';
    document.body.appendChild(pd);
    var pdImg = pd.querySelector('figure img'), lastCard = null, still = function () { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; };
    var vt = function (fn) {
      if (!document.startViewTransition || still()) { fn(); return null; }
      doc.classList.add('vt-card');
      var t = document.startViewTransition(fn);
      t.finished.finally(function () { doc.classList.remove('vt-card'); });
      return t;
    };
    var openCard = function (card) {
      lastCard = card;
      var img = card.querySelector('figure img'), link = card.querySelector('.link-chevron');
      var group = card.closest('.rail-group'), cat = group && group.querySelector('.rail-title strong');
      var title = card.querySelector('h3').textContent.trim();
      pdImg.src = img.currentSrc || img.src; pdImg.alt = img.alt; pdImg.style.objectPosition = img.style.objectPosition || '';
      pd.querySelector('.pd-cat').textContent = cat ? cat.textContent.replace(/\.$/, '') : '';
      pd.querySelector('h2').textContent = title;
      pd.querySelector('.pd-desc').textContent = card.querySelector('.card-body > p').textContent;
      var hl = HL[title] || [];
      pd.querySelector('.pd-hl').innerHTML = hl.map(function (t) { return '<li>' + t + '</li>'; }).join('');
      pd.querySelector('.pd-hl').hidden = !hl.length;
      pd.querySelector('.pd-tags').innerHTML = Array.prototype.map.call(card.querySelectorAll('.card-tags li'), function (li) { return '<li>' + li.textContent + '</li>'; }).join('');
      pd.querySelector('.pd-cta').innerHTML = link ? '<a class="button" href="' + link.href + '" target="_blank" rel="noopener noreferrer">' + link.textContent.trim() + '</a>' : '';
      img.style.viewTransitionName = 'pd-img';
      vt(function () { img.style.viewTransitionName = ''; pdImg.style.viewTransitionName = 'pd-img'; pd.showModal(); doc.classList.add('pd-open'); pd.querySelector('.pd-scroll').scrollTop = 0; });
      setTimeout(function () { pdImg.style.viewTransitionName = ''; }, 400);
    };
    var closeCard = function () {
      if (!pd.open || pd.classList.contains('is-closing')) return;
      var img = lastCard && lastCard.querySelector('figure img');
      var done = function () { pd.classList.remove('is-closing'); pd.close(); doc.classList.remove('pd-open'); if (lastCard) lastCard.querySelector('.card-open').focus({ preventScroll: true }); };
      var r = img && img.getBoundingClientRect();
      var onScreen = r && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight;
      if (document.startViewTransition && !still() && onScreen) {
        pdImg.style.viewTransitionName = 'pd-img';
        var t = vt(function () { pdImg.style.viewTransitionName = ''; img.style.viewTransitionName = 'pd-img'; done(); });
        t.finished.finally(function () { img.style.viewTransitionName = ''; });
      } else {
        pd.classList.add('is-closing');
        setTimeout(done, still() ? 220 : 150);
      }
    };
    cards.forEach(function (card) {
      var h = card.querySelector('h3');
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'card-open'; b.textContent = h.textContent;
      b.setAttribute('aria-haspopup', 'dialog');
      h.textContent = ''; h.appendChild(b);
      var more = document.createElement('span'); more.className = 'card-more'; more.setAttribute('aria-hidden', 'true'); more.textContent = 'View details';
      var p = card.querySelector('.card-body > p'); if (p) p.after(more);
      card.addEventListener('click', function (e) { if (e.target.closest('a')) return; openCard(card); });
    });
    pd.querySelector('.pd-close').addEventListener('click', closeCard);
    pd.addEventListener('cancel', function (e) { e.preventDefault(); closeCard(); });
    pd.addEventListener('click', function (e) { if (e.target === pd) closeCard(); });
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
  var CV = 'assets/Muhammad_Faiq_Zharfan_Johari_CV.pdf';
  var LI = 'https://www.linkedin.com/in/muhammadfaiqzharfanjohari1997/';

  /* EmailJS — fills in once the account is set up. Until then the form falls back to the mail app. */
  var EMAILJS = { publicKey: '9nXF9NqovoNzk3zvC', service: 'service_b0xlnci', tplNotify: 'template_kjjmx6l', tplReply: 'template_3nl4kcg' };
  var EMAILJS_READY = !!(EMAILJS.publicKey && EMAILJS.service && EMAILJS.tplNotify);

  function sendEmail(templateId, params) {
    return fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ service_id: EMAILJS.service, template_id: templateId, user_id: EMAILJS.publicKey, template_params: params })
    }).then(function (r) { if (!r.ok) throw new Error('send failed'); });
  }

  function mail(subject, body) { return 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body); }
  function wa(text) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text); }

  var needs = {
    site:  { label: 'A new website or redesign', short: 'a new website or redesign' },
    shop:  { label: 'An online store or web app', short: 'an online store or web app' },
    fix:   { label: 'Speed, security or SEO fixes', short: 'speed, security or SEO fixes' },
    care:  { label: 'Ongoing maintenance & hosting', short: 'ongoing website maintenance and hosting' }
  };

  var Q = {
    start: { title: 'What brings you here?', opts: [
      { b: 'I’m hiring', s: 'Recruiter or hiring manager', go: 'hire' },
      { b: 'I need help with a project', s: 'Business, agency or project owner', go: 'need' },
      { b: 'Just looking around', s: 'Curious, or a fellow developer', go: 'browse' }
    ]},
    hire: { title: 'What would be most useful?', opts: [
      { b: 'Read the full CV', s: 'Two pages, experience and results', end: 'cv' },
      { b: 'Arrange an interview', s: 'Email or WhatsApp', go: 'hireHow' },
      { b: 'Connect on LinkedIn', s: 'See my profile and network', end: 'linkedin' }
    ]},
    hireHow: { title: 'How should we talk?', opts: [
      { b: 'Email', s: 'A short form — sent straight to my inbox', end: 'hireEmail' },
      { b: 'WhatsApp', s: 'Quick message, filled in for you', end: 'hireWa' }
    ]},
    need: { title: 'What do you need?', opts: Object.keys(needs).map(function (k) { return { b: needs[k].label, go: 'needHow', set: k }; }) },
    needHow: { title: 'How should I get back to you?', opts: [
      { b: 'Email', s: 'A short form — best for a detailed brief', end: 'needEmail' },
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
      case 'cv': return { h: 'Here’s my full CV.', p: 'Experience, results and selected projects on two pages.', a: [{ t: 'View full CV', href: CV, ext: 1 }, { t: 'Email me', href: mail('Web Developer role', 'Hi Faiq,\n\nI read your CV and would like to talk about a role.\n\nCompany:\nRole:\nBest time to talk:\n\nThanks,\n'), sec: 1 }] };
      case 'linkedin': return { h: 'Let’s connect on LinkedIn.', p: 'Send me a request and a short note.', a: [{ t: 'Open LinkedIn', href: LI, ext: 1 }] };
      case 'hireEmail': return { form: 'hire' };
      case 'needEmail': return { form: 'need', need: n };
      case 'hireEmailApp':
        var hs = 'Interview — Web Developer role';
        return { h: 'Your email is ready.', p: 'It opens in your mail app with everything filled in. Just add your details and send.', subj: hs, a: [{ t: 'Open email', href: mail(hs, 'Hi Faiq,\n\nI came across your portfolio and would like to arrange an interview.\n\nCompany:\nRole:\nPreferred dates and times:\n\nThanks,\n') }, { t: 'View full CV', href: CV, ext: 1, sec: 1 }] };
      case 'hireWa': return { h: 'Your WhatsApp message is ready.', p: 'It opens WhatsApp with a message filled in, ready to send.', a: [{ t: 'Open WhatsApp', href: wa('Hi Faiq, I saw your portfolio and would like to arrange an interview for a web developer role.'), ext: 1 }, { t: 'View full CV', href: CV, ext: 1, sec: 1 }] };
      case 'needEmailApp':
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
  function field(name, label, opts) {
    opts = opts || {};
    var tag = opts.area ? '<textarea name="' + name + '" rows="5"' : '<input name="' + name + '" type="' + (opts.type || 'text') + '"';
    return '<label class="ff' + (opts.half ? ' ff-half' : '') + '"><span>' + label + (opts.req ? '' : ' <em>optional</em>') + '</span>' + tag +
      (opts.req ? ' required' : '') + (opts.ph ? ' placeholder="' + esc(opts.ph) + '"' : '') + (opts.ac ? ' autocomplete="' + opts.ac + '"' : '') +
      (opts.area ? '></textarea>' : '>') + (opts.req ? '<span class="ff-hint" aria-live="polite"></span>' : '') + '</label>';
  }

  function showForm(kind, n) {
    var hire = kind === 'hire';
    box.innerHTML = '<div class="finder-step">' + meta(3) + '<form class="finder-result finder-form" novalidate>' +
      '<p class="eyebrow">' + (hire ? 'Arrange an interview' : 'Project enquiry · ' + esc(n.label)) + '</p>' +
      '<h3>' + (hire ? 'Tell me about the role.' : 'Tell me about your project.') + '</h3>' +
      '<div class="ff-grid">' +
        field('from_name', 'Your name', { req: 1, half: 1, ac: 'name' }) +
        field('from_email', 'Email', { req: 1, half: 1, type: 'email', ac: 'email' }) +
        field('company', hire ? 'Company' : 'Company or website', { half: 1, ac: 'organization' }) +
        field('role_or_need', hire ? 'Role' : 'What you need', { half: 1, ph: hire ? 'e.g. Full-Stack Developer' : n.label }) +
        field('timeline', hire ? 'Start date or interview times' : 'Timeline', { half: 1, ph: hire ? 'e.g. Feb 2027 · Tue/Wed PM' : 'e.g. Live by March' }) +
        field('budget', hire ? 'Salary range' : 'Budget range', { half: 1 }) +
        field('message', 'Message', { req: 1, area: 1, ph: hire ? 'A few lines about the team and the role.' : 'What you have now and what you want to achieve.' }) +
        '<input class="ff-trap" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '</div>' +
      '<p class="ff-error" role="alert" hidden></p>' +
      '<div class="cta-row"><button class="button" type="submit">Send message</button>' +
      '<a class="link-chevron ff-app" href="#">Use my mail app instead</a></div>' +
      '<p class="ff-note">You’ll get a confirmation email straight away. I reply within one working day.</p>' +
      '</form><p style="margin-top:18px"><button type="button" class="finder-back finder-restart">Start over</button></p></div>';

    var form = box.querySelector('form'), err = form.querySelector('.ff-error'), btn = form.querySelector('button[type=submit]');
    var reduceMo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Morph the button between states, animating its width so it never jumps
    var morph = function (label, state) {
      var w0 = btn.getBoundingClientRect().width;
      btn.classList.remove('is-sending', 'is-sent');
      if (state) btn.classList.add(state);
      btn.textContent = label;
      var w1 = btn.getBoundingClientRect().width;
      if (!reduceMo && btn.animate && Math.abs(w1 - w0) > 1) btn.animate([{ width: w0 + 'px' }, { width: w1 + 'px' }], { duration: 220, easing: 'cubic-bezier(.22, 1, .36, 1)' });
    };
    // Real-time feedback: each required field checks itself once it has been touched
    var rules = {
      from_name: function (v) { return v ? '' : 'Please add your name.'; },
      from_email: function (v) { return !v ? 'Please add your email.' : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'That email doesn’t look complete yet.'; },
      message: function (v) { return v ? '' : 'Please add a short message.'; }
    };
    var check = function (el) {
      var msg = rules[el.name](el.value.trim()), wrap = el.closest('.ff');
      wrap.classList.toggle('is-ok', !msg);
      wrap.classList.toggle('is-bad', !!msg);
      el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      wrap.querySelector('.ff-hint').textContent = msg;
      return !msg;
    };
    Object.keys(rules).forEach(function (name) {
      var el = form.querySelector('[name=' + name + ']');
      el.addEventListener('blur', function () { if (el.value.trim() || el.dataset.touched) { el.dataset.touched = 1; check(el); } });
      el.addEventListener('input', function () {
        if (el.dataset.touched) check(el);
        else if (rules[name](el.value.trim()) === '') { el.closest('.ff').classList.add('is-ok'); }
        else { el.closest('.ff').classList.remove('is-ok'); }
      });
    });
    form.querySelector('.ff-app').addEventListener('click', function (e) { e.preventDefault(); end(hire ? 'hireEmailApp' : 'needEmailApp'); });
    box.querySelector('.finder-restart').addEventListener('click', function () { trail = []; need = null; show('start', true); });
    bindBack();

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = {}; new FormData(form).forEach(function (v, k) { d[k] = String(v).trim(); });
      if (d.website) return; // spam bot filled the hidden field
      Object.keys(rules).forEach(function (name) { var el = form.querySelector('[name=' + name + ']'); el.dataset.touched = 1; check(el); });
      var bad = !d.from_name ? 'from_name' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.from_email) ? 'from_email' : !d.message ? 'message' : '';
      if (bad) {
        err.hidden = false;
        err.textContent = bad === 'from_email' ? 'Please enter a valid email address.' : 'Please fill in your ' + (bad === 'from_name' ? 'name' : 'message') + '.';
        form.querySelector('[name=' + bad + ']').focus();
        return;
      }
      err.hidden = true;
      var type = hire ? 'Interview request' : 'Project enquiry';
      var params = {
        enquiry_type: type, enquiry_label: hire ? 'Hiring' : 'Project',
        from_name: d.from_name, from_email: d.from_email,
        company: d.company || '—', role_or_need: d.role_or_need || (hire ? '—' : n.label),
        timeline: d.timeline || '—', budget: d.budget || '—', preferred_contact: 'Email',
        message: d.message, reply_subject: encodeURIComponent('Re: ' + type),
        submitted_at: new Date().toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kuala_Lumpur' }) + ' MYT'
      };

      if (!EMAILJS_READY) { // not configured yet: open the mail app with everything filled in
        window.location.href = mail(type + ' — ' + d.from_name, d.message + '\n\n' + d.from_name + (d.company ? '\n' + d.company : '') + '\n' + d.from_email);
        return;
      }

      btn.disabled = true; morph('Sending…', 'is-sending');
      sendEmail(EMAILJS.tplNotify, params)
        .then(function () { return EMAILJS.tplReply ? sendEmail(EMAILJS.tplReply, params).catch(function () {}) : null; })
        .then(function () {
          morph('Sent', 'is-sent');
          return new Promise(function (r) { setTimeout(r, reduceMo ? 0 : 700); });
        })
        .then(function () {
          box.innerHTML = '<div class="finder-step">' + meta(3) + '<div class="finder-result"><div class="ff-done" aria-hidden="true">✓</div><p class="eyebrow">Message sent</p>' +
            '<h3>Thanks, ' + esc(d.from_name.split(' ')[0]) + '. It’s in my inbox.</h3><p>A confirmation is on its way to ' + esc(d.from_email) + '. I’ll reply within one working day.</p>' +
            '<div class="cta-row"><a class="button" href="' + CV + '" target="_blank" rel="noopener noreferrer">View full CV</a><a class="link-chevron" href="#work">See selected work</a></div></div></div>';
          focusFirst();
        })
        .catch(function () {
          btn.disabled = false; morph('Send message');
          err.hidden = false;
          err.innerHTML = 'Something went wrong sending that. <a href="' + mail(type + ' — ' + d.from_name, d.message) + '">Send it from your mail app</a> instead.';
        });
    });
    focusFirst();
  }

  function end(key) {
    var r = result(key, need);
    if (r.form) { showForm(r.form, r.need || needs.site); return; }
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

/* Milestone counters: each digit rolls into place the first time the card is seen */
(function () {
  var odos = document.querySelectorAll('.odo[data-value]');
  if (!odos.length) return;
  var SLOTS = 3;
  odos.forEach(function (odo) {
    var chars = String(odo.getAttribute('data-value')).split('');
    while (chars.length < SLOTS) chars.unshift('');
    chars.forEach(function (ch, i) {
      var col = document.createElement('div');
      col.className = 'odo-col';
      if (/[0-9]/.test(ch)) {
        var strip = document.createElement('div');
        strip.className = 'odo-strip';
        // two laps of 0-9 so every digit gets a proper roll
        for (var n = 0; n < 20; n++) {
          var s = document.createElement('span'); s.textContent = n % 10; strip.appendChild(s);
        }
        strip.dataset.target = 10 + Number(ch);
        strip.style.transitionDelay = (i * 0.12) + 's';
        col.appendChild(strip);
      } else if (ch) {
        var st = document.createElement('span'); st.className = 'odo-static'; st.textContent = ch; col.appendChild(st);
      } else {
        var d = document.createElement('span'); d.className = 'odo-dash'; col.appendChild(d);
      }
      odo.appendChild(col);
    });
  });
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var HOLD = 3200, SPIN = 1800;   // ms showing the number, ms for one full spin
  function place(strip, pos, animate) {
    var h = strip.firstChild.getBoundingClientRect().height;
    if (!animate) strip.style.transition = 'none';
    strip.style.transform = 'translateY(' + (-h * pos) + 'px)';
    if (!animate) { strip.offsetHeight; strip.style.transition = ''; }
  }
  function spin(odo) {
    odo.querySelectorAll('.odo-strip').forEach(function (strip) {
      var d = Number(strip.dataset.target) - 10;
      place(strip, d, false);            // same digit, one lap earlier: an invisible jump
      requestAnimationFrame(function () { place(strip, 10 + d, true); });  // full lap back to it
    });
  }
  function start(odo) {
    if (odo._loop) return;
    odo.querySelectorAll('.odo-strip').forEach(function (s) { place(s, Number(s.dataset.target), true); });
    if (reduce) return;
    odo._loop = setInterval(function () { if (!document.hidden) spin(odo); }, HOLD + SPIN);
  }
  function stop(odo) { clearInterval(odo._loop); odo._loop = null; }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { e.isIntersecting ? start(e.target) : stop(e.target); });
    }, { threshold: 0.5 });
    odos.forEach(function (o) { io.observe(o); });
  } else { odos.forEach(start); }
  // keep digits aligned if the breakpoint changes the digit height
  window.addEventListener('resize', function () {
    odos.forEach(function (o) {
      o.querySelectorAll('.odo-strip').forEach(function (s) { if (s.style.transform) place(s, Number(s.dataset.target), false); });
    });
  });
})();
