/* Current page tab */
(function () {
  var parts = location.pathname.split('/').filter(Boolean);
  var last = (parts.pop() || 'home').toLowerCase();
  if (last === 'index.html') last = (parts.pop() || 'home').toLowerCase();
  document.querySelectorAll('[data-nav]').forEach(function (a) {
    if (a.getAttribute('data-nav') === last) {
      a.setAttribute('aria-current', 'page');
      if (a.scrollIntoView) a.scrollIntoView({ block: 'nearest', inline: 'center' });
    }
  });
})();

/* Theme switch */
(function () {
  var btn = document.querySelector('.theme');
  if (!btn) return;
  var root = document.documentElement;
  btn.addEventListener('click', function () {
    var now = root.getAttribute('data-theme') ||
      (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    var next = now === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });
})();

/* Report filters */
(function () {
  var filters = document.querySelectorAll('[data-filter]');
  var tiles = document.querySelectorAll('[data-tags]');
  if (!filters.length) return;
  filters.forEach(function (f) {
    f.addEventListener('click', function () {
      var want = f.getAttribute('data-filter');
      filters.forEach(function (x) { x.setAttribute('aria-pressed', x === f ? 'true' : 'false'); });
      tiles.forEach(function (t) {
        t.hidden = !(want === 'all' || t.getAttribute('data-tags') === want);
      });
    });
  });
})();

/* Live report viewer */
(function () {
  var view = document.getElementById('viewer');
  if (!view) return;
  var frame = document.getElementById('viewerFrame');
  var title = document.getElementById('viewerTitle');
  var closeBtn = document.getElementById('viewerClose');
  var opener = null;

  function open(tile) {
    opener = tile;
    title.textContent = tile.getAttribute('data-title');
    frame.src = tile.getAttribute('data-embed');
    view.classList.add('open');
    document.body.style.overflow = 'hidden';
    if (history.replaceState) history.replaceState(null, '', '#' + tile.id);
    closeBtn.focus();
  }
  function close() {
    view.classList.remove('open');
    document.body.style.overflow = '';
    frame.src = 'about:blank';
    if (history.replaceState) history.replaceState(null, '', location.pathname);
    if (opener) opener.focus();
  }
  document.querySelectorAll('[data-embed]').forEach(function (tile) {
    tile.addEventListener('click', function () { open(tile); });
  });
  closeBtn.addEventListener('click', close);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && view.classList.contains('open')) close();
  });

  /* A link such as /power-bi-projects/#onyx-july opens that report directly. */
  var id = decodeURIComponent(location.hash.slice(1));
  var target = id && document.getElementById(id);
  if (target && target.hasAttribute('data-embed')) open(target);
})();
