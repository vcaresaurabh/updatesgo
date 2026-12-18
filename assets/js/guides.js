/* Guide library filters, search, decoder tap-to-flip, TOC highlight */
document.addEventListener('DOMContentLoaded', function () {
  var cards = Array.prototype.slice.call(document.querySelectorAll('.gcard[data-cat]'));
  var btns = Array.prototype.slice.call(document.querySelectorAll('.fbtn[data-filter]'));
  var search = document.querySelector('[data-search]');
  var empty = document.querySelector('.empty-note');
  var cat = 'all';
  function apply() {
    var q = (search && search.value || '').trim().toLowerCase();
    var shown = 0;
    cards.forEach(function (c) {
      var ok = (cat === 'all' || c.getAttribute('data-cat') === cat) && (!q || c.getAttribute('data-q').indexOf(q) !== -1);
      c.hidden = !ok; if (ok) shown++;
    });
    ['setup', 'fix'].forEach(function (id) {
      var sec = document.getElementById(id);
      if (!sec) return;
      var any = sec.querySelectorAll('.gcard:not([hidden])').length > 0;
      var head = sec.querySelector('.cat-head');
      if (head) head.style.display = any ? '' : 'none';
    });
    if (empty) empty.hidden = shown !== 0;
  }
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      cat = b.getAttribute('data-filter');
      btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      apply();
    });
  });
  if (search) search.addEventListener('input', apply);
  if (search) {
    var qp = ''; try { qp = new URLSearchParams(location.search).get('q') || ''; } catch (e) {}
    if (qp) { search.value = qp; apply(); var lib = document.getElementById('library') || search; setTimeout(function () { lib.scrollIntoView({ block: 'start' }); }, 60); }
  }
  if (btns.length && /^#(setup|fix)$/.test(location.hash)) {
    var b = btns.filter(function (x) { return x.getAttribute('data-filter') === location.hash.slice(1); })[0];
    if (b) b.click();
  }

  Array.prototype.slice.call(document.querySelectorAll('.flip')).forEach(function (f) {
    f.addEventListener('click', function (e) {
      if (e.target.closest('a')) return;
      f.classList.toggle('is-flipped');
    });
    f.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { if (e.target === f) { e.preventDefault(); f.classList.toggle('is-flipped'); } }
    });
  });

  var toc = Array.prototype.slice.call(document.querySelectorAll('.toc a[href^="#"]'));
  if (toc.length && 'IntersectionObserver' in window) {
    var map = {};
    toc.forEach(function (a) { var el = document.getElementById(a.getAttribute('href').slice(1)); if (el) map[el.id] = a; });
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (x.isIntersecting && map[x.target.id]) {
          toc.forEach(function (a) { a.classList.remove('is-active'); });
          map[x.target.id].classList.add('is-active');
        }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    Object.keys(map).forEach(function (id) { io.observe(document.getElementById(id)); });
  }

  /* photo hero: background drifts and cards float against the pointer */
  var hero = document.querySelector('[data-hero]');
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (hero && !still) {
    var raf = 0;
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        hero.style.setProperty('--hx', (x - .5).toFixed(3));
        hero.style.setProperty('--hy', (y - .5).toFixed(3));
        hero.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
        hero.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      });
    });
    hero.addEventListener('pointerleave', function () { hero.style.setProperty('--hx', 0); hero.style.setProperty('--hy', 0); });
  }
});
