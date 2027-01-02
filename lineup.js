// The lineup builder. Works out the average runs a batting order scores in a 6-inning game (a Markov chain over outs and bases).
{
  const GAMES = SAMPLE.GAMES, $ = id => document.getElementById(id);
  const coach = SAMPLE.players.map((p, i) => ({ id: i, n: p.name, a: p.avg, o: p.obp, s: p.slg, sb: p.sb, x: p.index, run: Math.min(.85, p.sb / (p.h - p.d - p.t - p.hr + p.bb)) }));
  let order = [...coach];

  // chance of a walk, single, double, triple, homer, walk then a steal of second, single then a steal, and out each time up
  const chances = ({ a, o, s, run }) => {
    a = Math.min(a, .95); o = Math.min(Math.max(o, a), .96); const w = (o - a) / (1 - o), n = 1 + w, extra = Math.max(0, s - a);
    let d = .5 * extra, t = .2 * extra, h = extra / 30; const k = Math.min(1, a / (d + t + h || 1)); d *= k; t *= k; h *= k;
    const one = a - d - t - h;
    return [w * (1 - run), one * (1 - run), d, t, h, w * run, one * run, 1 - a].map(x => x / n);
  };
  // bases as bits: 1 first, 2 second, 4 third. Gives [bases after, runs scored].
  const move = (b, e) => {
    const all = (b & 1) + (b >> 1 & 1) + (b >> 2 & 1), deep = (b >> 1 & 1) + (b >> 2 & 1);
    if (e === 0) return !(b & 1) ? [b | 1, 0] : !(b & 2) ? [b | 2, 0] : !(b & 4) ? [7, 0] : [7, 1];
    return [[1 | (b & 1 ? 2 : 0), deep], [2 | (b & 1 ? 4 : 0), deep], [4, all], [0, all + 1]][e - 1];
  };
  const steal = ([b, r]) => b & 1 && !(b & 2) ? [b ^ 3, r] : [b, r]; // only when second is open
  const MOVES = Array.from({ length: 8 }, (_, b) => [...[0, 1, 2, 3, 4].map(e => move(b, e)), steal(move(b, 0)), steal(move(b, 1))]);
  const inning = (P, lead) => {
    let now = new Float64Array(24), runs = 0; now[0] = 1; const next = new Float64Array(9);
    for (let k = 0; k < 150; k++) {
      const p = P[(lead + k) % 9], to = new Float64Array(24); let live = 0;
      for (let i = 0; i < 24; i++) {
        const q = now[i]; if (q < 1e-10) continue; live += q; const outs = i >> 3, b = i & 7;
        if (outs === 2) next[(lead + k + 1) % 9] += q * p[7]; else to[i + 8] += q * p[7];
        for (let e = 0; e < 7; e++) { const [nb, r] = MOVES[b][e]; runs += q * p[e] * r; to[outs * 8 + nb] += q * p[e]; }
      }
      now = to; if (live < 1e-7) break;
    }
    return [runs, next];
  };
  const game = list => {
    const P = list.map(chances), I = P.map((_, i) => inning(P, i)); let up = new Float64Array(9), total = 0; up[0] = 1;
    for (let n = 0; n < 6; n++) { const to = new Float64Array(9); up.forEach((q, i) => { total += q * I[i][0]; I[i][1].forEach((x, j) => { to[j] += q * x; }); }); up = to; }
    return total;
  };
  const swap = (l, i, j) => { const c = [...l]; [c[i], c[j]] = [c[j], c[i]]; return c; };
  // A style leans the order toward speed at the top or power in the middle. The runs shown are always the honest estimate.
  const LEAN = {
    runs: () => 0,
    speed: l => l.reduce((t, p, i) => t + p.run * [.9, .7, .2, 0, 0, 0, 0, .2, .5][i], 0),
    power: l => l.reduce((t, p, i) => t + (p.s - p.a) * [0, .3, 1.6, 2, 1.4, .6, 0, 0, 0][i], 0),
  };
  const climb = (list, lean) => { const worth = l => game(l) + lean(l); let top = worth(list), better = true; while (better) { better = false; for (let i = 0; i < 9; i++) for (let j = i + 1; j < 9; j++) { const c = swap(list, i, j), v = worth(c); if (v > top + 1e-9) { top = v; list = c; better = true; } } } return [list, top]; };
  const by = [...coach].sort((x, y) => y.o + y.s - x.o - x.s), starts = [coach, by, [...by.slice(1, 3), by[0], ...by.slice(3)]];
  const ours = lean => starts.map(l => climb(l, lean)).sort((x, y) => y[1] - x[1])[0][0];
  const ORDERS = { coach, runs: ours(LEAN.runs), speed: ours(LEAN.speed), power: ours(LEAN.power) }, best = game(ORDERS.runs), worst = game([...by].reverse());

  // ---------- drawing ----------
  const ol = $('order'), fmt = v => v.toFixed(3).replace(/^0/, '');
  const score = () => {
    const now = game(order), gap = (best - now) * GAMES;
    $('rpg').textContent = now.toFixed(1); $('meter').firstElementChild.style.width = Math.max(3, Math.min(100, (now - worst) / (best - worst) * 100)) + '%';
    $('verdict').textContent = gap < .15 ? 'Our best order.' : `${gap.toFixed(1)} fewer runs a season than our best.`;
    for (const b of $('style').children) b.setAttribute('aria-pressed', ORDERS[b.dataset.style].every((p, i) => p === order[i]));
  };
  const draw = () => {
    const was = new Map([...ol.querySelectorAll('li[data-id]')].map(l => [l.dataset.id, l.getBoundingClientRect().top]));
    ol.innerHTML = '<li class="head"><span>Hitter</span><span>Offensive Impact Index (OII)</span></li>';
    order.forEach((p, i) => {
      const li = document.createElement('li'); li.dataset.id = p.id;
      li.innerHTML = `<span class="n">${i + 1}</span><span class="nm">${p.n}<small><i>${fmt(p.o)} OBP</i><i>${fmt(p.s)} SLG</i><i>${p.sb} SB</i></small></span><b class="ix" style="--x:${Math.max(0, Math.min(100, (p.x - 33) * 2.5))}%">${p.x}</b><button class="grip" aria-label="Move ${p.n}, batting ${i + 1}. Use the up and down arrow keys."></button>`;
      ol.append(li);
      const from = was.get(String(p.id)), to = li.getBoundingClientRect().top;
      if (from !== undefined && from !== to && !matchMedia('(prefers-reduced-motion: reduce)').matches) li.animate([{ transform: `translateY(${from - to}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,.9,.3,1)' });
    });
    score();
  };
  const put = (i, j) => { if (j < 0 || j > 8 || i === j) return; const c = [...order]; c.splice(j, 0, c.splice(i, 1)[0]); order = c; };

  ol.addEventListener('keydown', e => {
    if (!e.target.matches('.grip') || !/^Arrow(Up|Down)$/.test(e.key)) return; e.preventDefault();
    const id = e.target.parentElement.dataset.id, i = order.findIndex(p => p.id == id); put(i, i + (e.key === 'ArrowUp' ? -1 : 1)); draw(); ol.querySelector(`[data-id="${id}"] .grip`).focus();
  });
  ol.addEventListener('pointerdown', e => {
    const li = e.target.closest('li[data-id]'); if (!li || (e.pointerType !== 'mouse' && !e.target.closest('.grip'))) return;
    const start = e.clientY, from = order.findIndex(p => p.id == li.dataset.id), rows = [...ol.querySelectorAll('li[data-id]')], high = li.offsetHeight; let to = from;
    li.classList.add('up'); li.setPointerCapture(e.pointerId);
    const drag = m => {
      const dy = Math.max(-from * high, Math.min((8 - from) * high, m.clientY - start)); li.style.transform = `translateY(${dy}px)`; to = from + Math.round(dy / high);
      rows.forEach((r, i) => { if (r !== li) { r.style.transition = 'transform .2s'; r.style.transform = `translateY(${i > from && i <= to ? -high : i < from && i >= to ? high : 0}px)`; } });
    };
    const end = () => { li.removeEventListener('pointermove', drag); li.removeEventListener('pointerup', end); li.removeEventListener('pointercancel', end); put(from, to); draw(); };
    li.addEventListener('pointermove', drag); li.addEventListener('pointerup', end); li.addEventListener('pointercancel', end);
  });
  $('style').onclick = e => { const b = e.target.closest('button'); if (!b) return; order = [...ORDERS[b.dataset.style]]; draw(); };
  // custom work: a sample question fills in the form, and a visitor's own words are never replaced
  let filled = ''; const ask = text => { const q = $('message'); if (!q.value.trim() || q.value === filled) q.value = filled = text; };
  $('asks').onclick = e => { const a = e.target.closest('a'); if (a) ask(a.textContent); };
  $('get-order').onclick = () => ask("I'd like a plan for my team.");
  draw();
}
