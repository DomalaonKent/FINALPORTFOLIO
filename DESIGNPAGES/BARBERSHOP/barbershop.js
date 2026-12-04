// Manila Grooming Co. case study — constellation bg, lightbox, scroll reveal
(function () {
  // Constellation background
  var canvas = document.getElementById('constellation-canvas');
  if (canvas) {
    var ctx = canvas.getContext('2d');
    var W, H, dots;
    var resize = function () { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; };
    var initDots = function () {
      dots = Array.from({ length: 55 }, function () {
        return { x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .18, vy: (Math.random() - .5) * .18, r: Math.random() * 2.5 + .8 };
      });
    };
    var draw = function () {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < dots.length; i++) {
        for (var j = i + 1; j < dots.length; j++) {
          var dx = dots[i].x - dots[j].x, dy = dots[i].y - dots[j].y, dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 160) {
            ctx.beginPath();
            ctx.strokeStyle = 'rgba(160,133,74,' + ((1 - dist / 160) * .25) + ')';
            ctx.lineWidth = .6;
            ctx.moveTo(dots[i].x, dots[i].y);
            ctx.lineTo(dots[j].x, dots[j].y);
            ctx.stroke();
          }
        }
      }
      dots.forEach(function (d) {
        ctx.beginPath();
        ctx.fillStyle = 'rgba(160,133,74,0.4)';
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
        d.x += d.vx; d.y += d.vy;
        if (d.x < 0 || d.x > W) d.vx *= -1;
        if (d.y < 0 || d.y > H) d.vy *= -1;
      });
      requestAnimationFrame(draw);
    };
    resize(); initDots(); draw();
    window.addEventListener('resize', function () { resize(); initDots(); });
  }

  // Lightbox
  var lb = document.getElementById('lb');
  if (lb) {
    var im = lb.querySelector('img');
    document.querySelectorAll('button.thumb').forEach(function (b) {
      b.addEventListener('click', function () {
        im.src = b.dataset.full;
        lb.scrollTop = 0;
        lb.classList.add('on');
      });
    });
    lb.addEventListener('click', function () { lb.classList.remove('on'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') lb.classList.remove('on'); });
  }

  // Scroll reveal
  document.documentElement.classList.add('js');
  var els = document.querySelectorAll('.rv,.stage');
  els.forEach(function (e) { e.classList.add('rv'); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) {
        if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); }
      });
    }, { threshold: .08 });
    els.forEach(function (e) { io.observe(e); });
  } else {
    els.forEach(function (e) { e.classList.add('in'); });
  }
})();

// Light / dark mode — shares the "theme" key with the main site
(function () {
  var root = document.documentElement;
  var btn = document.querySelector('.theme-btn');
  if (btn && !btn.querySelector('.theme-icon')) {
    btn.innerHTML = '<span class="theme-icon"></span><span class="theme-label"></span>';
  }
  function apply(t) {
    root.setAttribute('data-theme', t);
    if (btn) {
      var icon = btn.querySelector('.theme-icon');
      var label = btn.querySelector('.theme-label');
      if (icon) icon.textContent = t === 'dark' ? '☀️' : '🌙';
      if (label) label.textContent = t === 'dark' ? 'Light' : 'Dark';
    }
  }
  var saved = 'light';
  try { saved = localStorage.getItem('theme') || 'light'; } catch (e) {}
  apply(saved);
  if (btn) btn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    apply(next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });
})();