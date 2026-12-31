// December snow. Shows from 1 to 31 December by the visitor's own date.
// To preview at any time add ?snow=1 to the address (?snow=0 turns it off).
const FLAG = new URLSearchParams(location.search).get('snow');
const active = FLAG === '1' || (FLAG !== '0' && new Date().getMonth() === 11);

if (active && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const canvas = document.createElement('canvas');
  canvas.className = 'snow';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  const context = canvas.getContext('2d');
  let width = 0, height = 0, flakes = [], last = 0;

  const flake = (y) => ({ x: Math.random() * width, y, r: 1 + Math.random() * 2.2, speed: 18 + Math.random() * 30, phase: Math.random() * 6.28 });
  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    width = document.documentElement.clientWidth;
    height = innerHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    flakes = Array.from({ length: Math.min(70, Math.round(width / 16)) }, () => flake(Math.random() * height));
  }
  function draw(time) {
    const step = Math.min(0.05, (time - last) / 1000);
    last = time;
    context.clearRect(0, 0, width, height);
    context.beginPath();
    for (const f of flakes) {
      f.y += f.speed * step;
      f.phase += step;
      const x = f.x + Math.sin(f.phase) * 14;
      context.moveTo(x + f.r, f.y);
      context.arc(x, f.y, f.r, 0, 6.29);
      if (f.y > height + 4) Object.assign(f, flake(-4));
    }
    // Pale blue with a faint edge, so flakes show on light and dark sections.
    context.fillStyle = 'rgb(214 236 248 / 0.85)';
    context.strokeStyle = 'rgb(70 130 165 / 0.35)';
    context.lineWidth = 0.6;
    context.fill();
    context.stroke();
    requestAnimationFrame(draw);
  }
  resize();
  addEventListener('resize', () => { if (document.documentElement.clientWidth !== width || Math.abs(innerHeight - height) > 120) resize(); });
  requestAnimationFrame((time) => { last = time; draw(time); });
}
