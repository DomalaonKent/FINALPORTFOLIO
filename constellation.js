// Shared constellation background — subtle, scroll-friendly
(function () {
  var canvas = document.getElementById('constellation-canvas');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'constellation-canvas';
    document.body.insertBefore(canvas, document.body.firstChild);
  }
  var ctx = canvas.getContext('2d');
  var W, H, dots;

  // Mas mahina na — dagdagan lang ang line/dot kung gusto mo ulit palakasin
  var THEMES = {
  light: { rgb: '170,110,10',  line: 0.55, dot: 0.75 },
  dark:  { rgb: '225,190,115', line: 0.45, dot: 0.65 }
};

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SPEED = reduceMotion ? 0 : 0.12;
var COUNT = 55;
var LINK_DIST = 160;

  function resize() { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
  function initDots() {
    dots = Array.from({ length: COUNT }, function () {
      return {
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - .5) * SPEED * 2,
        vy: (Math.random() - .5) * SPEED * 2,
        r: Math.random() * 1.6 + 0.8
      };
    });
  }

  function draw() {
    var theme = document.documentElement.getAttribute('data-theme') === 'dark' ? THEMES.dark : THEMES.light;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < dots.length; i++) {
      for (var j = i + 1; j < dots.length; j++) {
        var dx = dots[i].x - dots[j].x, dy = dots[i].y - dots[j].y, dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < LINK_DIST) {
          ctx.beginPath();
          ctx.strokeStyle = 'rgba(' + theme.rgb + ',' + ((1 - dist / LINK_DIST) * theme.line) + ')';
          ctx.lineWidth = .7;
          ctx.moveTo(dots[i].x, dots[i].y);
          ctx.lineTo(dots[j].x, dots[j].y);
          ctx.stroke();
        }
      }
    }
    dots.forEach(function (d) {
      ctx.beginPath();
      ctx.fillStyle = 'rgba(' + theme.rgb + ',' + theme.dot + ')';
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
      d.x += d.vx; d.y += d.vy;
      if (d.x < 0 || d.x > W) d.vx *= -1;
      if (d.y < 0 || d.y > H) d.vy *= -1;
    });
    requestAnimationFrame(draw);
  }

  // Fade out habang nag-i-scroll para hindi nakakahilo
  var scrollTimer;
  window.addEventListener('scroll', function () {
    canvas.classList.add('is-scrolling');
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(function () { canvas.classList.remove('is-scrolling'); }, 150);
  }, { passive: true });

  resize(); initDots(); draw();
  window.addEventListener('resize', function () { resize(); initDots(); });
})();