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
});
