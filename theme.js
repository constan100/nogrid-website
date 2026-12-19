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
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (_) {}
    paint();
  });
  media.addEventListener('change', paint);
  document.addEventListener('DOMContentLoaded', paint);
})();
