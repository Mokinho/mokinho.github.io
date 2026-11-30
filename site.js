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
