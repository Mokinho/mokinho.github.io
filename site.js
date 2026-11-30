(function () {
  var doc = document.documentElement;
  doc.classList.add('js');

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
    src.src = 'assets/brand/icon/image.png';
  }

  // Only one FAQ open at a time
  var faqs = document.querySelectorAll('.faq details');
  faqs.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) faqs.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });
})();
