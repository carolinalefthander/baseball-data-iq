// Two sample plans for a coach: the weekend's pitching and one game's playing time. Made-up players from sample.js.
{
  const $ = id => document.getElementById(id);

  // ---------- weekend pitching: nobody pitches twice, and rest days follow MLB and USA Baseball's Pitch Smart guide, ages 11 and 12 ----------
  const GAMES = [['Sat', '9:00', 6], ['Sat', '12:30', 6], ['Sun', '8:00', 0], ['Sun', '11:30', 0]], DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const rest = n => n <= 20 ? 0 : n <= 35 ? 1 : n <= 50 ? 2 : n <= 65 ? 3 : 4; // days off after this many pitches
  const arms = SAMPLE.players.filter(p => /P/.test(p.role)).sort((a, b) => b.pitch - a.pitch).map(p => p.name), resting = new Set();
  let big = 3;
  const weekend = () => {
    const ready = arms.filter(n => !resting.has(n)), first = [big, ...[0, 1, 2, 3].filter(i => i !== big)], plan = [];
    first.forEach((g, i) => { const two = ready[4 + i]; plan[g] = two ? [[ready[i], 50], [two, 35]] : [[ready[i], 75]]; });
    return plan;
  };
  const pitching = () => {
    const back = (g, n) => DAYS[(GAMES[g][2] + rest(n) + 1) % 7];
    $('games').innerHTML = weekend().map((staff, g) => `<button data-game="${g}" aria-pressed="${g === big}"><span class="when"><b>${GAMES[g][0]}</b>${GAMES[g][1]}${g === big ? '<em>Big game</em>' : ''}</span><span class="staff">${staff.map(([n, c]) => `<span style="--n:${c}"><b>${n}</b>${c} pitches<small>Ready ${back(g, c)}</small></span>`).join('')}</span></button>`).join('');
    $('arms').innerHTML = arms.map(n => `<button data-arm="${n}" aria-pressed="${!resting.has(n)}">${n}</button>`).join('');
    $('arms-say').textContent = resting.size ? `Resting: ${[...resting].join(', ')}.` : 'Tap an arm to rest it.';
  };
  $('games').onclick = e => { const b = e.target.closest('button'); if (!b) return; big = +b.dataset.game; pitching(); $('games').children[big].focus({ preventScroll: true }); };
  $('arms').onclick = e => {
    const n = e.target.closest('button')?.dataset.arm; if (!n) return;
    if (!resting.delete(n)) { if (resting.size > 2) resting.delete([...resting][0]); resting.add(n); }
    pitching(); $('arms').querySelector(`[data-arm="${n}"]`).focus({ preventScroll: true });
  };
  pitching();

  // ---------- playing time: who sits each inning, then the best spot for everyone else ----------
  const SPOTS = ['C', '1B', '2B', '3B', 'SS', 'LF', 'CF', 'RF'], FIT = { // how well each player fits a spot, 3 is best
    Ellis: { '2B': 3, SS: 2 }, Sato: { SS: 3, '2B': 2, '3B': 1 }, Okafor: { '1B': 3, '3B': 1 }, Brandt: { C: 3, '1B': 1 }, Ramsey: { CF: 3, LF: 2, RF: 2 }, Vance: { RF: 3, LF: 2, CF: 2 },
    Pruitt: { LF: 3, RF: 2, CF: 2 }, Dunleavy: { '3B': 3, '1B': 2 }, Keller: { LF: 2, CF: 2, RF: 2, '2B': 1 }, Hollis: { C: 2, '3B': 2, RF: 1 }, Nash: { '2B': 2, LF: 2, SS: 1, RF: 1 }, Tran: { '1B': 2, RF: 2, LF: 1, '3B': 1 },
  };
  const TEAM = Object.keys(FIT), PITCH = ['Sato', 'Sato', 'Sato', 'Ramsey', 'Ramsey', 'Ramsey'];
  const SITS = { even: [1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2], mix: [1, 1, 1, 1, 1, 1, 1, 1, 1, 3, 3, 3], win: [0, 0, 0, 0, 0, 0, 2, 2, 2, 4, 4, 4] };
  const field = (who, last) => { // best total fit, with a little extra for staying put
    const seen = new Map(), go = (i, used) => {
      if (i === 8) return [0, []]; if (seen.has(used)) return seen.get(used); let top = [-1e9, []];
      for (let k = 0; k < 8; k++) if (!(used >> k & 1)) { const n = who[k], [v, l] = go(i + 1, used | 1 << k), mine = (FIT[n][SPOTS[i]] ?? -9) + (last[n] === SPOTS[i] ? .6 : 0) + v; if (mine > top[0]) top = [mine, [n, ...l]]; }
      seen.set(used, top); return top;
    };
    return go(0, 0);
  };
  const game = style => {
    const left = Object.fromEntries(TEAM.map((n, i) => [n, SITS[style][i]])), rows = Object.fromEntries(TEAM.map(n => [n, []])); let last = {};
    for (let inn = 0; inn < 6; inn++) {
      const can = TEAM.filter(n => left[n] && n !== PITCH[inn]), open = n => PITCH.slice(inn).filter(x => x !== n).length; let top = [-1e9]; // open: innings left when this player could sit
      for (let a = 0; a < can.length; a++) for (let b = a + 1; b < can.length; b++) for (let c = b + 1; c < can.length; c++) {
        const sit = [can[a], can[b], can[c]]; if (can.some(n => left[n] >= open(n) && !sit.includes(n))) continue; const [v, spots] = field(TEAM.filter(n => n !== PITCH[inn] && !sit.includes(n)), last);
        const due = sit.reduce((t, n) => t + 12 * left[n] / open(n) - (last[n] === '' ? 9 : 0), 0); if (v + due > top[0]) top = [v + due, sit, spots];
      }
      last = { [PITCH[inn]]: 'P' }; top[1].forEach(n => { last[n] = ''; left[n]--; }); top[2].forEach((n, i) => { last[n] = SPOTS[i]; });
      TEAM.forEach(n => rows[n].push(last[n]));
    }
    return rows;
  };
  const made = {}, KIND = s => !s ? 'sit' : s === 'P' ? 'p' : s === 'C' ? 'c' : /F/.test(s) ? 'of' : 'if';
  const time = style => {
    const rows = made[style] ??= game(style), played = n => rows[n].filter(Boolean).length;
    $('grid').innerHTML = `<thead><tr><th>Inning</th>${[1, 2, 3, 4, 5, 6].map(i => `<th>${i}</th>`).join('')}</tr></thead><tbody>${TEAM.map(n => `<tr><th>${n}</th>${rows[n].map(s => `<td><i class="${KIND(s)}">${s || 'Sit'}</i></td>`).join('')}</tr>`).join('')}</tbody>`;
    $('least').textContent = `Everyone plays ${Math.min(...TEAM.map(played))} innings or more.`;
    for (const b of $('share-time').children) b.setAttribute('aria-pressed', b.dataset.time === style);
  };
  $('share-time').onclick = e => { const b = e.target.closest('button'); if (b) time(b.dataset.time); };
  time('mix');
}
