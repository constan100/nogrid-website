// Light/dark switch. Follows the phone until the visitor picks one; the pick is kept on this browser only.
(function () {
  var root = document.documentElement;
  var fr = root.lang === 'fr';
  var media = matchMedia('(prefers-color-scheme: dark)');
  function current() { return root.dataset.theme || (media.matches ? 'dark' : 'light'); }
  function paint() {
    var dark = current() === 'dark';
    document.querySelectorAll('.theme-toggle').forEach(function (b) {
      b.setAttribute('aria-label', fr ? (dark ? 'Passer en mode clair' : 'Passer en mode sombre') : (dark ? 'Switch to light mode' : 'Switch to dark mode'));
      b.setAttribute('aria-pressed', String(dark));
      b.textContent = dark ? '☀︎' : '☾';
    });
  }
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.theme-toggle')) return;
    var next = current() === 'dark' ? 'light' : 'dark';
    function apply() {
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (_) {}
      paint();
    }
    // The new theme spreads in a circle from the button, like in the app.
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || calm) return apply();
    var box = e.target.closest('.theme-toggle').getBoundingClientRect();
    var x = box.left + box.width / 2, y = box.top + box.height / 2;
    var r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(apply).ready.then(function () {
      root.animate(
        { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)'] },
        { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)', pseudoElement: '::view-transition-new(root)' }
      );
    });
  });
  media.addEventListener('change', paint);
  document.addEventListener('DOMContentLoaded', paint);
})();
