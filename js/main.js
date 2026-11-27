(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  /* current page in the menu */
  var parts = location.pathname.split('/').filter(Boolean);
  var last = (parts.pop() || 'home').toLowerCase();
  if (last === 'index.html') last = (parts.pop() || 'home').toLowerCase();
  $$('[data-nav]').forEach(function (a) { if (a.getAttribute('data-nav') === last) a.setAttribute('aria-current', 'page'); });

  /* page-load sequence */
  requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('ready'); }); });

  /* nav state, progress bar, timeline fill: one scroll handler */
  var nav = $('.nav'), bar = $('.progress'), timeline = $('#timeline'), jobs = $$('.job');
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY || 0;
    if (nav) nav.classList.toggle('scrolled', y > 12);
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    if (timeline) {
      var r = timeline.getBoundingClientRect(), mark = window.innerHeight * 0.62;
      var p = Math.max(0, Math.min(1, (mark - r.top) / r.height));
      timeline.style.setProperty('--p', p.toFixed(4));
      jobs.forEach(function (j) { j.classList.toggle('on', j.getBoundingClientRect().top + 44 < mark); });
    }
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* mobile menu */
  var burger = $('.burger');
  if (burger) {
    var setMenu = function (open) {
      root.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    };
    burger.addEventListener('click', function () { setMenu(!root.classList.contains('menu-open')); });
    $$('.drawer a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* scroll reveal + counters */
  function countUp(el) {
    var to = parseInt(el.getAttribute('data-count'), 10);
    if (reduce || !to) { el.textContent = to; return; }
    var t0 = null, dur = 1400;
    el.textContent = '0';
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var revealEls = $$('[data-r]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        $$('[data-count]', e.target).forEach(countUp);
        io.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* cursor spotlight on cards */
  if (fine) {
    $$('.card, .cert').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        c.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* 3D tilt on the hero report */
  var tilt = $('#tilt');
  if (tilt && fine && !reduce) {
    var stage = tilt.parentElement;
    stage.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect();
      var dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5;
      tilt.style.setProperty('--ry', (dx * 14).toFixed(2) + 'deg');
      tilt.style.setProperty('--rx', (-dy * 12).toFixed(2) + 'deg');
    });
    stage.addEventListener('pointerleave', function () {
      tilt.style.removeProperty('--ry'); tilt.style.removeProperty('--rx');
    });
  }

  /* report filters */
  var filters = $$('[data-filter]'), tiles = $$('[data-tags]');
  filters.forEach(function (f) {
    f.addEventListener('click', function () {
      var want = f.getAttribute('data-filter');
      filters.forEach(function (x) { x.setAttribute('aria-pressed', x === f ? 'true' : 'false'); });
      tiles.forEach(function (t) {
        t.hidden = !(want === 'all' || t.getAttribute('data-tags') === want);
        if (!t.hidden) t.classList.add('in');
      });
    });
  });

  /* live report viewer */
  var view = $('#viewer');
  if (view) {
    var frame = $('#viewerFrame'), vTitle = $('#viewerTitle'), closeBtn = $('#viewerClose'), opener = null;
    var openReport = function (tile) {
      opener = tile;
      vTitle.textContent = tile.getAttribute('data-title');
      frame.src = tile.getAttribute('data-embed');
      view.classList.add('open');
      document.body.style.overflow = 'hidden';
      if (history.replaceState) history.replaceState(null, '', '#' + tile.id);
      closeBtn.focus();
    };
    var closeReport = function () {
      view.classList.remove('open');
      document.body.style.overflow = '';
      frame.src = 'about:blank';
      if (history.replaceState) history.replaceState(null, '', location.pathname);
      if (opener) opener.focus();
    };
    $$('[data-embed]').forEach(function (t) { t.addEventListener('click', function () { openReport(t); }); });
    closeBtn.addEventListener('click', closeReport);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && view.classList.contains('open')) closeReport(); });
    var id = decodeURIComponent(location.hash.slice(1)), target = id && document.getElementById(id);
    if (target && target.hasAttribute('data-embed')) openReport(target);
  }

  /* hero: a live line chart drawn on canvas */
  var cv = $('#heroChart');
  if (cv && cv.getContext) {
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, t = 0, mx = -1, visible = true, raf = 0, lastT = 0;
    var hero = cv.parentElement;
    var series = [
      { c: '123,97,255', a: 0.5, w: 1.5, o: 0.9, k: [3.1, 7.3, 13.7], s: [0.20, -0.33, 0.47], y: 0.80 },
      { c: '61,139,255', a: 0.5, w: 1.5, o: 2.4, k: [2.3, 6.1, 11.9], s: [-0.17, 0.29, -0.41], y: 0.93 },
      { c: '242,200,17', a: 1.0, w: 2.6, o: 0.0, k: [2.7, 5.9, 12.3], s: [0.24, -0.37, 0.53], y: 0.87, main: true }
    ];
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = hero.clientWidth; H = hero.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function yAt(s, x) {
      var u = x / W;
      var v = Math.sin(u * s.k[0] + t * s.s[0] + s.o) * 0.50 + Math.sin(u * s.k[1] + t * s.s[1] + s.o * 2) * 0.30 + Math.sin(u * s.k[2] + t * s.s[2]) * 0.14;
      return H * (s.y - v * 0.085 - u * 0.05);
    }
    function frame() {
      ctx.clearRect(0, 0, W, H);
      var step = 72, off = (t * 26) % step, x, y;
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,0.045)';
      ctx.beginPath();
      for (x = -off; x < W; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
      for (y = step; y < H; y += step) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
      ctx.stroke();
      series.forEach(function (s) {
        ctx.beginPath();
        for (x = 0; x <= W + 8; x += 8) { y = yAt(s, x); if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
        if (s.main) {
          ctx.save();
          ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
          var g = ctx.createLinearGradient(0, H * 0.72, 0, H);
          g.addColorStop(0, 'rgba(242,200,17,0.16)'); g.addColorStop(1, 'rgba(242,200,17,0)');
          ctx.fillStyle = g; ctx.fill();
          ctx.restore();
          ctx.beginPath();
          for (x = 0; x <= W + 8; x += 8) { y = yAt(s, x); if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
          ctx.shadowColor = 'rgba(242,200,17,0.9)'; ctx.shadowBlur = 18;
        }
        ctx.lineWidth = s.w; ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(' + s.c + ',' + s.a + ')';
        ctx.stroke();
        ctx.shadowBlur = 0;
      });
      var main = series[2], px = mx >= 0 ? mx : W * (0.5 + 0.42 * Math.sin(t * 0.35));
      var py = yAt(main, px);
      ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.setLineDash([4, 6]);
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, H); ctx.stroke(); ctx.setLineDash([]);
      var pulse = 9 + Math.sin(t * 3) * 3;
      ctx.fillStyle = 'rgba(242,200,17,0.22)'; ctx.beginPath(); ctx.arc(px, py, pulse + 6, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#F2C811'; ctx.beginPath(); ctx.arc(px, py, 5, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = '#060913'; ctx.lineWidth = 2; ctx.stroke();
    }
    function loop(now) {
      raf = 0;
      if (!visible) return;
      var dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0.016;
      lastT = now; t += dt;
      frame();
      raf = requestAnimationFrame(loop);
    }
    function start() { if (!raf && !reduce) { lastT = 0; raf = requestAnimationFrame(loop); } }
    size(); t = 4; frame();
    window.addEventListener('resize', function () { size(); frame(); });
    if (fine) {
      hero.addEventListener('pointermove', function (e) { mx = e.clientX - hero.getBoundingClientRect().left; });
      hero.addEventListener('pointerleave', function () { mx = -1; });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) start(); }).observe(hero);
    }
    document.addEventListener('visibilitychange', function () { visible = !document.hidden; if (visible) start(); });
    start();
  }
})();
