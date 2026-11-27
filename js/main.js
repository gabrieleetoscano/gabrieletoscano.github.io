/* ---------- Nav: active state ---------- */
(function activeNav() {
  var parts = location.pathname.split('/').filter(Boolean);
  var last = (parts.pop() || 'home').toLowerCase();
  if (last === 'index.html') last = (parts.pop() || 'home').toLowerCase();
  document.querySelectorAll('[data-nav]').forEach(function (a) {
    if ((a.getAttribute('data-nav') || '').toLowerCase() === last) {
      a.classList.add('active');
      a.setAttribute('aria-current', 'page');
    }
  });
})();

/* ---------- Theme toggle ---------- */
(function theme() {
  var btn = document.querySelector('.theme-toggle');
  if (!btn) return;
  var root = document.documentElement;
  btn.addEventListener('click', function () {
    var current = root.getAttribute('data-theme') ||
      (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    var next = current === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });
})();

/* ---------- Mobile menu ---------- */
(function burger() {
  var b = document.querySelector('.nav-burger');
  var m = document.querySelector('.nav-links-m');
  if (!b || !m) return;
  function set(open) {
    m.classList.toggle('open', open);
    b.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  b.addEventListener('click', function () { set(!m.classList.contains('open')); });
  m.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
})();

/* ---------- Scroll reveal ---------- */
(function reveal() {
  var els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || !els.length) {
    els.forEach(function (e) { e.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
  els.forEach(function (e) { io.observe(e); });
})();

/* ---------- Project filters ---------- */
(function projectFilters() {
  var filters = document.querySelectorAll('[data-filter]');
  var cards = document.querySelectorAll('[data-tags]');
  if (!filters.length || !cards.length) return;
  filters.forEach(function (f) {
    f.addEventListener('click', function () {
      filters.forEach(function (x) { x.classList.remove('active'); });
      f.classList.add('active');
      var want = f.getAttribute('data-filter');
      cards.forEach(function (c) {
        var tags = (c.getAttribute('data-tags') || '').split(' ');
        c.style.display = (want === 'all' || tags.indexOf(want) !== -1) ? '' : 'none';
      });
    });
  });
})();

/* ---------- Power BI report viewer ---------- */
(function reportViewer() {
  var view = document.getElementById('reportView');
  var frame = document.getElementById('reportFrame');
  var closeBtn = document.getElementById('reportClose');
  if (!view || !frame) return;
  var lastFocus = null;

  function open(card) {
    lastFocus = card;
    frame.src = card.getAttribute('data-embed');
    view.classList.add('open');
    document.body.style.overflow = 'hidden';
    if (card.id && history.replaceState) history.replaceState(null, '', '#' + card.id);
    closeBtn.focus();
  }
  function close() {
    view.classList.remove('open');
    document.body.style.overflow = '';
    if (history.replaceState) history.replaceState(null, '', location.pathname);
    setTimeout(function () { frame.src = 'about:blank'; }, 250);
    if (lastFocus) lastFocus.focus();
  }

  document.querySelectorAll('.project[data-embed]').forEach(function (card) {
    card.addEventListener('click', function () { open(card); });
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(card); }
    });
  });
  closeBtn.addEventListener('click', close);
  view.addEventListener('click', function (e) { if (e.target === view) close(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && view.classList.contains('open')) close();
  });

  // Deep link from the home page: /power-bi-projects/#onyx-july opens that report.
  var id = decodeURIComponent(location.hash.slice(1));
  var target = id && document.getElementById(id);
  if (target && target.hasAttribute('data-embed')) open(target);
})();

/* ---------- Career timeline (hero chart) ---------- */
(function gantt() {
  var el = document.getElementById('gantt');
  var tip = document.getElementById('ganttTip');
  if (!el) return;

  // start = first month in the role, end = last month in the role (null = current)
  var roles = [
    { org: 'Técnicas Reunidas', role: 'Business Intelligence Specialist', start: [2026, 3], end: null },
    { org: 'Ayesa', role: 'Data Analyst & Business Consultant', start: [2025, 7], end: [2026, 3] },
    { org: 'Minor Hotels', role: 'Group Sales & Events Manager', start: [2022, 2], end: [2025, 6] }
  ];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var now = new Date();
  var nowYM = [now.getFullYear(), now.getMonth() + 1];
  var y0 = 2022;
  var y1 = Math.max(now.getFullYear() + 1, 2027);
  var total = (y1 - y0) * 12;
  function idx(ym) { return (ym[0] - y0) * 12 + (ym[1] - 1); }
  function fmt(ym) { return MONTHS[ym[1] - 1] + ' ' + ym[0]; }
  function span(months) {
    var y = Math.floor(months / 12), m = months % 12;
    return (y ? y + ' yr ' : '') + (m ? m + ' mo' : '') || '1 mo';
  }
  function node(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  var grid = node('div', 'gantt-grid');
  for (var y = y0; y <= y1; y++) {
    var line = node('i');
    line.style.left = ((y - y0) * 12 / total * 100) + '%';
    grid.appendChild(line);
  }
  el.appendChild(grid);

  roles.forEach(function (r, i) {
    var endYM = r.end || nowYM;
    var from = idx(r.start);
    // a role that hands over mid-month ends where the next one starts
    var to = (i > 0 && r.end && idx(r.end) === idx(roles[i - 1].start)) ? idx(r.end) : idx(endYM) + 1;
    var months = idx(endYM) - from + 1;

    var row = node('div', 'gantt-row');
    row.appendChild(node('div', 'gantt-label', r.org));
    var track = node('div', 'gantt-track');
    var bar = node('button', 'gantt-bar' + (r.end ? '' : ' is-current'));
    bar.type = 'button';
    bar.style.left = (from / total * 100) + '%';
    bar.style.width = 'calc(' + ((to - from) / total * 100) + '% - 2px)';
    var range = fmt(r.start) + ' – ' + (r.end ? fmt(r.end) : 'present');
    bar.setAttribute('aria-label', r.role + ', ' + r.org + ', ' + range + ', ' + span(months));

    function show() {
      tip.textContent = '';
      tip.appendChild(node('b', null, r.role));
      tip.appendChild(node('span', null, r.org));
      tip.appendChild(node('span', null, range + ' · ' + span(months)));
      var card = tip.parentElement.getBoundingClientRect();
      var b = bar.getBoundingClientRect();
      tip.classList.add('show');
      var left = b.left - card.left + b.width / 2 - tip.offsetWidth / 2;
      left = Math.max(8, Math.min(left, card.width - tip.offsetWidth - 8));
      tip.style.left = left + 'px';
      tip.style.top = (b.top - card.top - tip.offsetHeight - 8) + 'px';
    }
    function hide() { tip.classList.remove('show'); }
    bar.addEventListener('pointerenter', show);
    bar.addEventListener('pointerleave', hide);
    bar.addEventListener('focus', show);
    bar.addEventListener('blur', hide);

    track.appendChild(bar);
    row.appendChild(track);
    el.appendChild(row);
  });

  var axis = node('div', 'gantt-axis');
  for (var t = y0; t < y1; t++) {
    var lab = node('span', null, String(t));
    lab.style.left = ((t - y0) * 12 / total * 100) + '%';
    axis.appendChild(lab);
  }
  el.appendChild(axis);
})();
