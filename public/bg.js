// ONYX 背景：紫尘 + 六边形碎片
// 轻量 canvas，不抢内容。尊重 prefers-reduced-motion。
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'onyx-bg';
  document.body.appendChild(canvas);

  const style = document.createElement('style');
  style.textContent =
    '#onyx-bg{position:fixed;inset:0;z-index:0;pointer-events:none;}' +
    'body > *:not(canvas):not(.top):not(.nav){position:relative;z-index:1;}';
  document.head.appendChild(style);

  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
  let dust = [], hexes = [];

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();
  }

  function rand(a, b) { return a + Math.random() * (b - a); }

  function seed() {
    const dustCount = Math.max(24, Math.min(60, Math.floor(w * h / 26000)));
    dust = [];
    for (let i = 0; i < dustCount; i++) {
      dust.push({
        x: rand(0, w),
        y: rand(0, h),
        r: rand(0.7, 2.2),
        a: rand(0.12, 0.5),
        vy: rand(-0.18, -0.04),
        vx: rand(-0.06, 0.06),
        phase: rand(0, Math.PI * 2),
        wobble: rand(0.002, 0.007)
      });
    }

    const hexCount = 7;
    hexes = [];
    for (let i = 0; i < hexCount; i++) {
      hexes.push({
        x: rand(0, w),
        y: rand(0, h),
        r: rand(7, 16),
        rot: rand(0, Math.PI * 2),
        vr: rand(-0.0012, 0.0012),
        vy: rand(-0.12, -0.03),
        vx: rand(-0.04, 0.04),
        a: rand(0.05, 0.12)
      });
    }
  }

  function drawDust(t) {
    for (const p of dust) {
      p.x += p.vx + Math.sin(t * p.wobble + p.phase) * 0.06;
      p.y += p.vy;

      if (p.y < -8) { p.y = h + 8; p.x = rand(0, w); }
      if (p.x < -8) p.x = w + 8;
      if (p.x > w + 8) p.x = -8;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(170, 90, 250, ' + p.a + ')';
      ctx.fill();
    }
  }

  function drawHexagon(x, y, r, rot) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = rot + i * Math.PI / 3;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawHexes() {
    for (const hx of hexes) {
      hx.x += hx.vx;
      hx.y += hx.vy;
      hx.rot += hx.vr;

      if (hx.y < -30) { hx.y = h + 30; hx.x = rand(0, w); }
      if (hx.x < -30) hx.x = w + 30;
      if (hx.x > w + 30) hx.x = -30;

      drawHexagon(hx.x, hx.y, hx.r, hx.rot);
      ctx.strokeStyle = 'rgba(170, 90, 250, ' + hx.a + ')';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  function frame(t) {
    ctx.clearRect(0, 0, w, h);
    drawDust(t * 0.016);
    drawHexes();
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(frame);
})();
