/* Background: two depths of linked points, a scan line and labeled boxes that follow them. */
(() => {
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d');
  if (!g) return;
  canvas.className = 'bg-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const colors = ['#6048e8', '#13a6ba', '#e9a12b'], labels = ['car', 'person', 'sign'];
  const mouse = { x: 0, y: 0 }, shift = { x: 0, y: 0 };
  let width = 0, height = 0, points = [], frame = 0;

  function setup() {
    if (innerWidth === width) return; // ignore mobile toolbar height changes
    width = innerWidth; height = Math.max(innerHeight, canvas.clientHeight);
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = width * ratio; canvas.height = height * ratio;
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    points = Array.from({ length: width < 680 ? 30 : 80 }, (_, i) => ({
      x: Math.random() * width, y: Math.random() * height, depth: i % 2 ? 1 : .5,
      vx: Math.random() - .5, vy: Math.random() - .5, color: colors[i % 3]
    }));
    draw(0);
  }

  function draw(time) {
    g.clearRect(0, 0, width, height);
    shift.x += (mouse.x - shift.x) * .04;
    shift.y += (mouse.y - shift.y) * .04;
    const seen = points.map(p => {
      if (!still.matches) {
        p.x = (p.x + p.vx * p.depth * .25 + width) % width;
        p.y = (p.y + p.vy * p.depth * .25 + height) % height;
      }
      return { ...p, x: p.x + shift.x * p.depth, y: p.y + shift.y * p.depth };
    });
    seen.forEach((a, i) => {
      for (const b of seen.slice(i + 1)) {
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (a.depth !== b.depth || d > 140) continue;
        g.globalAlpha = .2 * a.depth * (1 - d / 140);
        g.strokeStyle = colors[0];
        g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
      }
      g.globalAlpha = .45 * a.depth;
      g.fillStyle = a.color;
      g.beginPath(); g.arc(a.x, a.y, 1.5 + a.depth, 0, 7); g.fill();
    });
    // Three boxes take turns drawing around a point.
    g.font = '600 12px sans-serif';
    labels.forEach((label, i) => {
      const t = still.matches ? .5 : (time / 7000 + i / 3) % 1;
      const p = seen[i * 7 + 1], size = 70 + i * 14;
      g.globalAlpha = .4 * Math.sin(t * Math.PI);
      g.strokeStyle = g.fillStyle = colors[i];
      g.setLineDash([size * 4 * Math.min(t * 3, 1), size * 4]);
      g.strokeRect(p.x - size / 2, p.y - size / 2, size, size);
      g.setLineDash([]);
      g.fillText(label, p.x - size / 2, p.y - size / 2 - 6);
    });
    // Scan line
    if (!still.matches) {
      g.globalAlpha = .12;
      g.fillStyle = colors[1];
      g.fillRect(0, (time / 25) % height, width, 2);
    }
  }

  const tick = time => { draw(time); frame = requestAnimationFrame(tick); };
  function start() {
    cancelAnimationFrame(frame);
    if (still.matches) draw(0);
    else if (!document.hidden) frame = requestAnimationFrame(tick);
  }
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || still.matches) return;
    mouse.x = (e.clientX / width - .5) * 30;
    mouse.y = (e.clientY / height - .5) * 30;
  });
  addEventListener('resize', setup);
  document.addEventListener('visibilitychange', start);
  still.addEventListener('change', start);
  setup();
  start();
})();
