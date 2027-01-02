// The hit map at the top of the page. Draws a small ballpark in 3D on a canvas and replays SEASON (season.js).
{
  const FENCE = 200, BASE = 70, WALL = 7; // feet, an 11U field
  const ORDER = ['all', '1', '2', '3', 'o'];
  const KINDS = { all: ['All', '#06e9d2'], 1: ['Singles', '#06e9d2'], 2: ['Doubles', '#ffb35c'], 3: ['Triples', '#ff6f61'], o: ['Outs', '#8c9bbd'] };
  const NAMES = { 1: 'Single', 2: 'Double', 3: 'Triple', o: 'Out' };
  const STEP = 190, FLIGHT = 1300; // milliseconds between balls, and in the air

  const $ = id => document.getElementById(id), cv = $('field'), g = cv.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rad = a => a * Math.PI / 180, mix = (a, b, t) => a + (b - a) * t;
  const spot = (a, r, z = 0) => [r * Math.sin(rad(a)), r * Math.cos(rad(a)), z];
  const balls = SEASON.map(([k, ev, la, a, d, h, r], i) => ({ k, ev, la, a, d, h, r, i }));

  // ---------- camera: tilt 0 = behind the plate, 1 = straight above ----------
  let W = 0, H = 0, low = 27, tilt = 0, turn = 0, scale = 1, cx = 0, cy = 0, cam;
  const look = () => {
    const p = rad(mix(low, 89.9, tilt)), y = rad(turn), dist = mix(250, 520, tilt), at = [0, 92, 0];
    const f = [Math.sin(y) * Math.cos(p), Math.cos(y) * Math.cos(p), -Math.sin(p)];
    const right = [Math.cos(y), -Math.sin(y), 0], up = [Math.sin(y) * Math.sin(p), Math.cos(y) * Math.sin(p), Math.cos(p)];
    cam = { pos: at.map((v, i) => v - f[i] * dist), f, right, up };
  };
  const raw = ([x, y, z]) => {
    const v = [x - cam.pos[0], y - cam.pos[1], z - cam.pos[2]], dot = a => v[0] * a[0] + v[1] * a[1] + v[2] * a[2];
    const d = Math.max(20, dot(cam.f)); return [dot(cam.right) / d, -dot(cam.up) / d];
  };
  const pt = p => { const [x, y] = raw(p); return [x * scale + cx, y * scale + cy]; };
  const fit = () => {
    look();
    const edge = [spot(0, 14).map((v, i) => i === 1 ? -14 : v)];
    for (let a = -45; a <= 45; a += 5) edge.push(spot(a, FENCE, WALL));
    edge.push(spot(-47, FENCE + 12), spot(47, FENCE + 12), spot(-45, FENCE, 30), spot(45, FENCE, 30));
    const xy = edge.map(raw), xs = xy.map(p => p[0]), ys = xy.map(p => p[1]);
    const [l, r, t, b] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const room = 84; // space kept above the fence for the count and the ball paths
    scale = Math.min((W - 8) / (r - l), (H - room - 18) / (b - t));
    cx = W / 2 - (l + r) / 2 * scale; cy = H - 16 - b * scale;
    const spare = H - room - 18 - (b - t) * scale; if (spare > 0) cy -= spare * .35;
  };

  // ---------- field ----------
  const shape = (pts, fill) => { g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...pt(p))); g.closePath(); g.fillStyle = fill; g.fill(); };
  const line = (pts, color, w) => { g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...pt(p))); g.strokeStyle = color; g.lineWidth = w; g.stroke(); };
  const arc = (r, z = 0, a0 = -45, a1 = 45) => Array.from({ length: 31 }, (_, i) => spot(mix(a0, a1, i / 30), r, z));
  const ring = (x, y, r) => Array.from({ length: 24 }, (_, i) => [x + r * Math.cos(i * Math.PI / 12), y + r * Math.sin(i * Math.PI / 12), 0]);
  const half = BASE / Math.SQRT2, home = [0, 0, 0], first = [half, half, 0], second = [0, half * 2, 0], third = [-half, half, 0];
  const drawField = () => {
    shape([[0, -14, 0], ...arc(FENCE + 12, 0, -47, 47)], '#142a55');
    for (let r = FENCE, i = 0; r > 100; r -= 20, i++) shape([home, ...arc(r)], i % 2 ? '#17406a' : '#1a4974');
    shape([home, ...arc(100)], '#2c4672');                          // infield dirt
    const grass = [[0, 9, 0], [half - 9, half, 0], [0, half * 2 - 9, 0], [9 - half, half, 0]];
    shape(grass, '#1a4974'); shape(ring(0, 0, 9), '#2c4672'); shape(ring(0, 46, 6), '#2c4672');
    line([spot(-45, FENCE), home, spot(45, FENCE)], '#dbe6f7', 1.5);
    const posts = arc(FENCE, WALL);
    shape([...arc(FENCE), ...posts.slice().reverse()], '#0a1733'); line(posts, '#06e9d2', 2.5);
    [-45, 45].forEach(a => line([spot(a, FENCE), spot(a, FENCE, 30)], '#dbe6f7', 2));
    [first, second, third].forEach(([x, y]) => shape([[x - 2.2, y, 0], [x, y + 2.2, 0], [x + 2.2, y, 0], [x, y - 2.2, 0]], '#fff'));
    shape([[-1.6, 0, 0], [-1.6, 1.6, 0], [1.6, 1.6, 0], [1.6, 0, 0], [0, -1.6, 0]], '#fff');
    const [x, y] = pt(spot(0, FENCE, WALL + 3)); g.fillStyle = '#dbe6f7'; g.font = '600 14px Archivo, sans-serif'; g.textAlign = 'center'; g.fillText('200 ft', x, y - 5);
  };

  // ---------- balls ----------
  const AIR = .72; // share of the time in the air, the rest is the roll
  const where = (b, t) => {
    if (t < AIR || b.r <= b.d) { const u = Math.min(1, t / (b.r <= b.d ? 1 : AIR)); return spot(b.a, b.d * u, 2.5 * (1 - u) + 4 * b.h * u * (1 - u)); }
    const u = (t - AIR) / (1 - AIR); return spot(b.a, mix(b.d, b.r, 1 - (1 - u) ** 2));
  };
  let kind = 'all', picked = null, clock = still ? 1e9 : 0, last = 0, tiltTo = 0, run = 0, seen = true;
  const END = (balls.length - 1) * STEP + FLIGHT, on = b => b.k !== 'k' && (kind === 'all' || b.k === kind);
  const draw = () => {
    g.clearRect(0, 0, W, H); drawField(); g.lineCap = 'round'; g.lineJoin = 'round';
    const list = balls.filter(on).sort((a, b) => (a === picked) - (b === picked));
    for (const b of list) {
      const t = Math.min(1, (clock - b.i * STEP) / FLIGHT); if (t <= 0) continue;
      const main = b === picked, age = clock - b.i * STEP - FLIGHT, color = KINDS[b.k][1];
      const path = []; for (let i = 0, n = 22; i <= n; i++) path.push(where(b, t * i / n));
      const rest = b.k === 'o' ? .28 : kind === 'all' ? .42 : .75;
      g.globalAlpha = main ? 1 : picked ? .12 : mix(1, rest, Math.max(0, Math.min(1, age / 700)));
      line(path, color, main ? 4 : t < 1 ? 2.5 : 1.5);
      const [x, y] = pt(path[path.length - 1]), r = main ? 7 : t < 1 ? 4.5 : { 1: 3.5, 2: 4.5, 3: 5.5, o: 3 }[b.k];
      g.globalAlpha = picked && !main ? .25 : 1; g.beginPath(); g.arc(x, y, r, 0, 7);
      if (b.k === 'o' && t === 1) { g.strokeStyle = color; g.lineWidth = 1.5; g.stroke(); }
      else { g.fillStyle = t < 1 ? '#fff' : color; g.fill(); g.strokeStyle = '#0d1b3a'; g.lineWidth = 1; g.stroke(); }
    }
    g.globalAlpha = 1; tally();
  };
  const tally = () => {
    const done = balls.filter(b => clock >= b.i * STEP + FLIGHT), hits = done.filter(b => +b.k).length;
    const [big, small] = $('count').children, avg = done.length ? hits / done.length : 0;
    big.textContent = avg === 1 ? '1.000' : avg.toFixed(3).slice(1); small.textContent = `${hits} hit${hits === 1 ? '' : 's'} in ${done.length} at-bat${done.length === 1 ? '' : 's'}`;
  };
  const tick = now => {
    run = 0; const dt = Math.min(50, now - last); last = now; clock += dt;
    if (Math.abs(tiltTo - tilt) > .002) { tilt += (tiltTo - tilt) * Math.min(1, dt / 160); fit(); } else if (tilt !== tiltTo) { tilt = tiltTo; fit(); }
    draw(); if (seen && (clock < END + 800 || tilt !== tiltTo)) go();
  };
  const go = () => { if (!run) run = requestAnimationFrame(tick); };
  const wake = () => { last = performance.now(); go(); };

  // ---------- controls ----------
  const say = () => {
    const b = picked;
    if (b) { $('ball').textContent = `${NAMES[b.k]}, at-bat ${b.i + 1}. Est. ${b.ev} mph off the bat, ` + (b.la < 6 ? 'on the ground.' : `landed est. ${b.d} ft from home.`); return; }
    const list = balls.filter(on), pct = f => Math.round(list.filter(f).length / list.length * 100);
    const left = pct(b => b.a < -15), right = pct(b => b.a > 15);
    $('ball').textContent = list.length < 5 ? 'Tap a ball to see how it was hit.' : `${left}% to left, ${100 - left - right}% up the middle, ${right}% to right. Tap a ball for details.`;
  };
  $('kinds').innerHTML = ORDER.map(k => [k, ...KINDS[k]]).map(([k, n, c]) => `<button data-k="${k}" aria-pressed="${k === 'all'}">${k === 'all' ? '' : `<i style="--c:${c}"></i>`}${n} ${balls.filter(b => b.k !== 'k' && (k === 'all' || b.k === k)).length}</button>`).join('');
  $('kinds').onclick = e => {
    const k = e.target.closest('button')?.dataset.k; if (!k) return; kind = k; picked = null; clock = Math.max(clock, END);
    for (const b of $('kinds').children) b.setAttribute('aria-pressed', b.dataset.k === k);
    say(); wake();
  };
  $('replay').onclick = () => { clock = 0; picked = null; kind = 'all'; for (const b of $('kinds').children) b.setAttribute('aria-pressed', b.dataset.k === 'all'); say(); wake(); };
  $('view').onclick = () => { tiltTo = tiltTo ? 0 : 1; turn = 0; $('view').textContent = tiltTo ? 'From the plate' : 'From above'; if (still) tilt = tiltTo; fit(); wake(); };
  let grab = null;
  cv.onpointerdown = e => { grab = { x: e.clientX, from: turn, moved: false }; };
  addEventListener('pointermove', e => {
    if (!grab) return; const dx = e.clientX - grab.x; if (Math.abs(dx) > 6) grab.moved = true;
    if (grab.moved) { turn = Math.max(-40, Math.min(40, grab.from - dx * .2)); fit(); wake(); }
  });
  addEventListener('pointercancel', () => { grab = null; });
  addEventListener('pointerup', e => {
    if (!grab) return; const moved = grab.moved; grab = null; if (moved) return;
    const box = cv.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top; let near = 26, hit = null;
    for (const b of balls.filter(on)) { if (clock < b.i * STEP + FLIGHT) continue; const [bx, by] = pt(where(b, 1)), d = Math.hypot(bx - x, by - y); if (d < near) { near = d; hit = b; } }
    picked = hit; say(); wake();
  });

  const size = () => {
    const q = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * q; cv.height = H * q; g.setTransform(q, 0, 0, q, 0, 0); low = W / H > 1.2 ? 30 : 46; fit(); draw();
  };
  const watchSize = new ResizeObserver(size); watchSize.observe(cv);
  const watchView = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && clock < END + 800) wake(); }); watchView.observe(cv);
  document.fonts?.ready.then(() => { if (W) draw(); });
  say();
}
