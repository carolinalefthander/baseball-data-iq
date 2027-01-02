// The lineup builder. Works out the average runs a batting order scores in a 6-inning game (a Markov chain over outs and bases).
{
  const GAMES = 39, KEY = 'bdiq-lineup', $ = id => document.getElementById(id);
  const TEAM = [ // name, average, on-base, slugging, in the order the coach had them
    ['Parker', .414, .573, .957], ['Cooper', .481, .617, .633], ['Brooks', .597, .677, .861], ['Walker', .440, .517, .520], ['Reed', .524, .610, .683],
    ['Miller', .394, .533, .592], ['Davis', .422, .527, .556], ['Foster', .344, .474, .410], ['Hayes', .291, .480, .309],
  ];
  const fresh = () => TEAM.map(([n, a, o, s], i) => ({ id: i, n, a, o, s }));
  let order = fresh(), own = false;
  try { const old = JSON.parse(localStorage.getItem(KEY)); if (old?.length === 9 && old.every(p => typeof p.n === 'string' && [p.a, p.o, p.s].every(Number.isFinite))) { order = old; own = true; } } catch {}

  // chance of a walk, single, double, triple, homer and out each time up
  const chances = ({ a, o, s }) => {
    a = Math.min(a, .95); o = Math.min(Math.max(o, a), .96); const w = (o - a) / (1 - o), n = 1 + w, extra = Math.max(0, s - a);
    let d = .5 * extra, t = .2 * extra, h = extra / 30; const k = Math.min(1, a / (d + t + h || 1)); d *= k; t *= k; h *= k;
    return [w / n, (a - d - t - h) / n, d / n, t / n, h / n, (1 - a) / n];
  };
  // bases as bits: 1 first, 2 second, 4 third. Gives [bases after, runs scored].
  const move = (b, e) => {
    const all = (b & 1) + (b >> 1 & 1) + (b >> 2 & 1), deep = (b >> 1 & 1) + (b >> 2 & 1);
    if (e === 0) return !(b & 1) ? [b | 1, 0] : !(b & 2) ? [b | 2, 0] : !(b & 4) ? [7, 0] : [7, 1];
    return [[1 | (b & 1 ? 2 : 0), deep], [2 | (b & 1 ? 4 : 0), deep], [4, all], [0, all + 1]][e - 1];
  };
  const MOVES = Array.from({ length: 8 }, (_, b) => [0, 1, 2, 3, 4].map(e => move(b, e)));
  const inning = (P, lead) => {
    let now = new Float64Array(24), runs = 0; now[0] = 1; const next = new Float64Array(9);
    for (let k = 0; k < 150; k++) {
      const p = P[(lead + k) % 9], to = new Float64Array(24); let live = 0;
      for (let i = 0; i < 24; i++) {
        const q = now[i]; if (q < 1e-10) continue; live += q; const outs = i >> 3, b = i & 7;
        if (outs === 2) next[(lead + k + 1) % 9] += q * p[5]; else to[i + 8] += q * p[5];
        for (let e = 0; e < 5; e++) { const [nb, r] = MOVES[b][e]; runs += q * p[e] * r; to[outs * 8 + nb] += q * p[e]; }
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
  const climb = list => { let top = game(list), better = true; while (better) { better = false; for (let i = 0; i < 9; i++) for (let j = i + 1; j < 9; j++) { const c = swap(list, i, j), v = game(c); if (v > top + 1e-9) { top = v; list = c; better = true; } } } return [list, top]; };
  let best, worst;
  const solve = () => {
    const by = [...order].sort((x, y) => y.o + y.s - x.o - x.s);
    best = [order, by, [...by.slice(1, 3), by[0], ...by.slice(3)]].map(climb).sort((x, y) => y[1] - x[1])[0]; worst = game([...by].reverse());
  };

  // ---------- drawing ----------
  const ol = $('order'), fmt = v => v.toFixed(3).replace(/^0/, '');
  const score = () => {
    const now = game(order), top = Math.max(best[1], now), gap = (top - now) * GAMES;
    $('rpg').textContent = now.toFixed(1); $('meter').firstElementChild.style.width = Math.max(3, Math.min(100, (now - worst) / (top - worst || 1) * 100)) + '%';
    $('verdict').textContent = gap < .15 ? "That's the best order this calculator can find." : `About ${gap.toFixed(1)} runs a season short of the best order.`;
  };
  const draw = () => {
    const was = new Map([...ol.querySelectorAll('li[data-id]')].map(l => [l.dataset.id, l.getBoundingClientRect().top]));
    ol.innerHTML = '<li class="head"><span></span><span>Hitter</span><span class="v">On-base</span><span class="v">Slug</span><span></span></li>';
    order.forEach((p, i) => {
      const li = document.createElement('li'); li.dataset.id = p.id;
      li.innerHTML = `<span class="n">${i + 1}</span><span class="nm"></span><span class="v"></span><span class="v"></span><button class="grip"></button>`;
      const [, name, o, s, grip] = li.children; grip.setAttribute('aria-label', `Move ${p.n}, batting ${i + 1}. Use the up and down arrow keys.`);
      if (own) [[name, 'n', p.n, 'Name'], [o, 'o', fmt(p.o), 'On-base'], [s, 's', fmt(p.s), 'Slugging']].forEach(([el, k, v, label]) => {
        const box = document.createElement('input'); box.id = `p${p.id}${k}`; box.value = v; box.setAttribute('aria-label', `${label}, hitter ${i + 1}`); if (k !== 'n') box.inputMode = 'decimal'; else box.maxLength = 20;
        box.onchange = () => {
          if (k === 'n') p.n = box.value.trim() || p.n;
          else { let x = parseFloat(box.value); if (x > 4) x /= 1000; if (x >= 0 && x <= (k === 'o' ? 1 : 4)) { p[k] = x; p.a = Math.min(.8 * p.o, p.s); } }
          box.value = k === 'n' ? p.n : fmt(p[k]); save(); solve(); score();
        };
        el.append(box);
      });
      else { name.textContent = p.n; o.textContent = fmt(p.o); s.textContent = fmt(p.s); }
      ol.append(li);
      const from = was.get(String(p.id)), to = li.getBoundingClientRect().top;
      if (from !== undefined && from !== to && !matchMedia('(prefers-reduced-motion: reduce)').matches) li.animate([{ transform: `translateY(${from - to}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,.9,.3,1)' });
    });
    score();
  };
  const save = () => { try { if (own) localStorage.setItem(KEY, JSON.stringify(order)); else localStorage.removeItem(KEY); } catch {} };
  const put = (i, j) => { if (j < 0 || j > 8 || i === j) return; const c = [...order]; c.splice(j, 0, c.splice(i, 1)[0]); order = c; save(); };

  ol.addEventListener('keydown', e => {
    if (!e.target.matches('.grip') || !/^Arrow(Up|Down)$/.test(e.key)) return; e.preventDefault();
    const id = e.target.parentElement.dataset.id, i = order.findIndex(p => p.id == id); put(i, i + (e.key === 'ArrowUp' ? -1 : 1)); draw(); ol.querySelector(`[data-id="${id}"] .grip`).focus();
  });
  ol.addEventListener('pointerdown', e => {
    const li = e.target.closest('li[data-id]'); if (!li || e.target.matches('input') || (e.pointerType !== 'mouse' && !e.target.closest('.grip'))) return;
    const start = e.clientY, from = order.findIndex(p => p.id == li.dataset.id), rows = [...ol.querySelectorAll('li[data-id]')], high = li.offsetHeight; let to = from;
    li.classList.add('up'); li.setPointerCapture(e.pointerId);
    const drag = m => {
      const dy = Math.max(-from * high, Math.min((8 - from) * high, m.clientY - start)); li.style.transform = `translateY(${dy}px)`; to = from + Math.round(dy / high);
      rows.forEach((r, i) => { if (r !== li) { r.style.transition = 'transform .2s'; r.style.transform = `translateY(${i > from && i <= to ? -high : i < from && i >= to ? high : 0}px)`; } });
    };
    const end = () => { li.removeEventListener('pointermove', drag); li.removeEventListener('pointerup', end); li.removeEventListener('pointercancel', end); put(from, to); draw(); };
    li.addEventListener('pointermove', drag); li.addEventListener('pointerup', end); li.addEventListener('pointercancel', end);
  });
  $('best').onclick = () => { order = best[0]; save(); draw(); };
  $('reset').onclick = () => { own = false; $('own').checked = false; order = fresh(); save(); solve(); draw(); };
  $('own').checked = own; $('own').onchange = e => { own = e.target.checked; if (!own) order = fresh(); save(); solve(); draw(); if (own) $(`p${order[0].id}n`).focus(); };
  solve(); draw();
}
