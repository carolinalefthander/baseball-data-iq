// The sample reports visitors tap through. Every name and number is made up (the team is in sample.js).
// Players are compared only with their own team or program. Don't add comparisons from other sites or apps.
{
  const $ = id => document.getElementById(id);
  const nums = list => `<div class="nums">${list.map(([v, n]) => `<div><b>${v}</b><span>${n}</span></div>`).join('')}</div>`;
  // name, mark, group middle, group best, rank note. The bar runs from the worst side to the group's best; the line is the middle.
  const versus = (list, key) => `<p class="key">${key}</p><div class="bars">${list.map(([n, mark, mid, best, note]) => {
    const f = s => parseFloat(s), at = 40 + 60 * (f(mark) - f(mid)) / (f(best) - f(mid));
    return `<div class="bar"><span>${n}</span><b>${mark}</b><div class="track" style="--w:${Math.max(4, Math.min(100, at))}%;--m:40%"><i></i><u></u></div><small>${note}</small></div>`;
  }).join('')}</div>`;
  const work = list => `<div>${list.map(([t, , plan]) => `<details><summary>${t}</summary><p>${plan}</p></details>`).join('')}</div>`;

  // ---------- the sample team, from sample.js ----------
  const T = SAMPLE.players, me = T.find(p => p.name === 'Ellis'), no0 = v => v.toFixed(3).replace(/^0/, ''), one = v => v.toFixed(1);
  const sum = f => T.reduce((n, p) => n + f(p), 0);
  const ROW = { avg: ['Batting average', no0], obp: ['On-base', no0], slg: ['Slugging', no0], ops: ['OPS', no0], krate: ['Strikeout rate', v => one(v) + '%', 1], strikes: ['Strikes thrown', v => one(v) + '%'], k: ['Strikeouts', String], free: ['Walks and hit batters per 6 innings', v => v.toFixed(2), 1], whip: ['Walks and hits per inning', v => v.toFixed(2), 1] };
  const inTeam = keys => versus(keys.map(k => {
    const [n, f, low] = ROW[k], v = T.map(p => p[k]).sort((a, b) => low ? a - b : b - a), at = v.indexOf(me[k]) + 1;
    return [n, f(me[k]), f(v[4]), f(v[0]), `${at}${['st', 'nd', 'rd'][at - 1] || 'th'} of 9${low ? ', lower is better' : ''}`];
  }), 'Line: middle of the team. Full bar: best.');
  let sort = 'all', open = 'Ellis';
  const COLS = { all: 'Overall', hit: 'Hit', pitch: 'Pitch', field: 'Field' };
  const table = () => `<p>Tap a heading or a player.</p><table style="margin-top:12px"><thead><tr><th>Player</th>${Object.entries(COLS).map(([k, n]) => `<th${sort === k ? ' aria-sort="descending"' : ''}><button data-sort="${k}">${n}</button></th>`).join('')}</tr></thead><tbody>${[...T].sort((a, b) => b[sort] - a[sort]).map(p => `<tr><td><button data-open="${p.name}" aria-expanded="${open === p.name}">${p.name}</button></td>${Object.keys(COLS).map(k => `<td${k === sort ? ' class="on"' : ''}>${one(p[k])}</td>`).join('')}</tr>${open === p.name ? `<tr class="more"><td colspan="5">${p.role}: ${no0(p.avg)} average, ${no0(p.obp)} on-base, ${one(p.strikes)}% strikes.</td></tr>` : ''}`).join('')}</tbody></table>`;

  const ip = sum(p => p.ip), walks = sum(p => p.w), plunked = sum(p => p.hb), errors = sum(p => p.err), chances = sum(p => p.tc);
  const TESTS = [['Shuttle run', '5.41 s', '5.12 s'], ['Medicine ball toss', "21' 4\"", "24' 7\"", 256, 295], ['Home to first', '3.71 s', '3.52 s'], ['Broad jump', '66 in', '71 in'], ['Glove to glove, short to first', '1.94 s', '1.79 s'], ['Double play turn', '1.82 s', '1.78 s']]
    .map(([n, a, b, x = parseFloat(a), y = parseFloat(b)]) => [n, a, b, Math.abs(y - x) / x * 100]), most = Math.max(...TESTS.map(t => t[3]));

  // times on base and trips to the plate in the first 16 games. The second half is the season total minus these.
  const HALF = { Keller: [7, 34], Vance: [14, 40], Pruitt: [10, 38], Ramsey: [14, 44] };
  const improved = () => {
    const rows = Object.entries(HALF).map(([name, [on, up]]) => { const p = T.find(x => x.name === name); return [name, on / up, (p.h + p.bb - on) / (p.ab + p.bb - up)]; }).sort((a, b) => (b[2] - b[1]) - (a[2] - a[1]));
    return `<p class="key">On-base, first half to second half.</p><div class="bars">${rows.map(([n, a, b]) => `<div class="bar"><span>${n}</span><b>${no0(b)}</b><div class="track" style="--w:${b / .55 * 100}%;--m:${a / .55 * 100}%"><i></i><u></u></div><small>was ${no0(a)}</small></div>`).join('')}</div>`;
  };
  // ---------- the sample tryout: name, overall rating, place once graded ----------
  const LIST = [['M. Braswell', 71.2, 3], ['C. Alvarez', 58.4, 5], ['D. Kirkland', 44.1, 7], ['R. Boone', 66.9, 4], ['J. Whitfield', 82.8, 1], ['T. Sedgwick', 51.3, 6], ['A. Coulter', 74.5, 2], ['P. Nash', 39.7, 8]];
  const CLOSE = [['Alvarez', 62, 54, 58, 58.4], ['Sedgwick', 47, 57, 51, 51.3]]; // overall is 45% hitting, 35% pitching, 20% fielding
  const SAY = ['Before any grading.', 'Same players, no names.', 'Whitfield goes from fifth to first.'];
  const blind = at => {
    const ladder = $('ladder'); if (!ladder) return;
    ladder.classList.toggle('hide', at === 1);
    LIST.forEach(([, , graded], i) => { const li = ladder.children[i], place = at === 2 ? graded : i + 1; li.style.transform = `translateY(${(place - 1) * 47}px)`; li.firstElementChild.textContent = place; li.lastElementChild.style.visibility = at === 2 ? '' : 'hidden'; li.classList.toggle('win', at === 2 && place === 1); });
    for (const b of $('blind').children) b.setAttribute('aria-pressed', +b.dataset.at === at);
    $('blind-say').textContent = SAY[at];
  };

  const REPORTS = {
    team: { tab: 'End of season', get: 'Get one for your team', ask: "I'd like an end of season report for my team.", name: 'Sample team, 11U', about: `Nine regulars, ${SAMPLE.GAMES} games.`, tabs: {
      Rankings: table,
      'Most improved': improved,
      'Team numbers': () => nums([[no0(sum(p => p.h) / sum(p => p.ab)), 'team average'], [no0(sum(p => p.h + p.bb) / sum(p => p.ab + p.bb)), 'team on-base'], [sum(p => p.sb), 'stolen bases'], [no0(1 - errors / chances), 'fielding']]),
      'Fix by spring': () => work([
        ['Cut the free passes', `${one((walks + plunked) / ip * 6)} walks and hit batters for every 6 innings.`, 'Get first-pitch strikes above 60%. Miss away, not inside.'],
        ['Battle with two strikes', `Strikeouts bunch up in a few bats, led by Dunleavy at ${one(T.find(p => p.name === 'Dunleavy').krate)}%.`, 'Start batting practice with two strikes. Choke up.'],
        ['Clean up infield throws', `${errors} errors on ${chances} chances.`, 'Feet toward first, quicker transfers.']]) } },
    tryout: { tab: 'Tryouts', get: 'Get one for your tryout', ask: "I'd like a report for our tryouts.", name: 'Sample tryout, 11U', about: 'Eight players, five spots.', tabs: {
      Rankings: () => `<p>We cover the names until the grading is done.</p><div class="pick" id="blind" role="group" aria-label="Tryout list">${["Coach's list", 'Covered', 'Graded'].map((t, i) => `<button data-at="${i}">${t}</button>`).join('')}</div><ul id="ladder">${LIST.map(([n, r]) => `<li><b></b><span>${n}</span><em>${one(r)}</em></li>`).join('')}</ul><p class="fine" id="blind-say" aria-live="polite"></p>`,
      'Last spot': () => `<table><thead><tr><th>Player</th><th>Hit</th><th>Pitch</th><th>Field</th><th>Overall</th></tr></thead><tbody>${CLOSE.map(([n, ...v]) => `<tr><td>${n}</td>${v.map(x => `<td>${one(x)}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="call">Alvarez, for the bat. Sedgwick has the better arm.</p>`,
      'For parents': () => '<h4>T. Sedgwick, sixth of eight</h4><p>Strong arm, and throws strikes. Hitting was the gap.</p><h4>Work on next</h4><p>Short, quick swings off a tee. Come back in the spring.</p>' } },
    player: { tab: 'One player', get: 'Get one for your player', ask: "I'd like a report for my player.", name: 'Ellis, 11U', about: 'Second base and right-handed pitcher. Full season.', tabs: {
      Summary: () => `<div class="lead-in"><figure>${clip('homer', 'A real highlight reel: Matthew Nieves hits a home run, with the ball traced')}<figcaption>Real reel: Matthew Nieves. Sample numbers.</figcaption></figure><div>` + nums([[no0(me.obp), 'on-base'], [no0(me.ops), 'OPS'], [one(me.krate) + '%', 'strikeouts'], ['58', 'mph top fastball']]) + '<h4>Work on next</h4><p>Lift the ball. Win the first pitch.</p></div></div>',
      Hitting: () => nums([[me.h, `hits in ${me.ab} at-bats`], [me.d + me.t + me.hr, 'extra-base hits'], [me.bb, 'walks'], [me.sb, 'stolen bases']]) + inTeam(['avg', 'obp', 'slg', 'krate']),
      Pitching: () => nums([['58', 'mph top fastball'], [me.k, `strikeouts in ${me.ip} innings`], [one(me.strikes) + '%', 'strikes'], [me.w, 'walks']]) + inTeam(['strikes', 'k', 'free', 'whip']),
      'Work on next': () => work([
        ['Turn doubles into home runs', `${me.d} doubles, ${me.t} triples and no home runs. The swing is level and hits line drives.`, 'Swing slightly up, and meet inside pitches farther out front.'],
        ['Win the first pitch', 'Only 52% of first pitches are strikes, so too many at-bats start behind.', 'Attack the middle of the zone.'],
        ['Add a changeup', 'Better hitters sit on the fastball.', 'A circle change, 8 to 10 mph slower, with the same arm speed.']]) } },
    training: { tab: 'Training', get: 'Get one for your program', ask: "I'd like training reports for our program.", name: 'Riley, age 12', about: 'Eight weeks of strength, speed and glove work. 24 athletes.', tabs: {
      'Before and after': () => nums([['15%', 'more rotational power'], ['7.7%', 'faster glove to glove'], ['7.6%', 'longer broad jump'], ['5.4%', 'faster shuttle']]) + `<div class="bars">${TESTS.map(([n, a, b, p]) => `<div class="bar"><span>${n}</span><b>${b}</b><div class="track" style="--w:${p / most * 100}%"><i></i></div><small>${one(p)}% better, was ${a}</small></div>`).join('')}</div>`,
      'Against the group': () => versus([['Shuttle run', '5.12 s', '5.38', '4.97', '4th of 24'], ['Broad jump', '71 in', '67', '76', '5th of 24'], ['Home to first', '3.52 s', '3.66', '3.38', '6th of 24'], ['Throw from short', '54 mph', '51', '59', '7th of 24'], ['Double play turn', '1.78 s', '1.70', '1.48', '16th, the one to fix']], 'Line: middle of the group. Full bar: best.'),
      'Work on next': () => work([
        ['Quicker double play turn', '1.78 seconds against 1.70 for the middle of the group.', 'Short-hop wall drills. Set the feet early and skip the false step.'],
        ['Even out both sides', "The right-side toss went 24' 7\". The left went 21' 2\".", 'Medicine ball tosses from the weaker side.'],
        ['Throw harder across the diamond', '54 mph from short, a little above the middle of the group.', 'Footwork toward the target, so the legs help the throw.']]) } },
  };

  let which = 'team', tab = 'Rankings', filled = '';
  const show = () => {
    const r = REPORTS[which];
    $('which').innerHTML = Object.entries(REPORTS).map(([k, v]) => `<button data-which="${k}" aria-pressed="${k === which}">${v.tab}</button>`).join('');
    $('report').innerHTML = `<div class="who"><h3>${r.name}</h3><p>${r.about}</p></div><div class="tabs" role="tablist">${Object.keys(r.tabs).map(t => `<button role="tab" data-tab="${t}" aria-selected="${t === tab}">${t}</button>`).join('')}</div><div class="pane" role="tabpanel" aria-label="${tab}">${r.tabs[tab]()}</div>`;
    watchClips($('report')); blind(0); $('get').textContent = r.get;
  };
  const press = e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.at) return blind(+d.at);
    if (d.which) { which = d.which; tab = Object.keys(REPORTS[which].tabs)[0]; }
    else if (d.tab) tab = d.tab;
    else if (d.sort) sort = d.sort;
    else if (d.open) open = open === d.open ? '' : d.open;
    else return;
    const slide = document.querySelector('.tabs').scrollLeft; show(); if (!d.which) document.querySelector('.tabs').scrollLeft = slide;
    const [k, v] = Object.entries(d)[0]; document.querySelector(`[data-${k}="${v}"]`)?.focus({ preventScroll: true });
  };
  $('which').onclick = $('report').onclick = press;
  // The button under a report starts the question for them, unless they've already typed one.
  $('get').onclick = () => { const q = $('message'); if (!q.value.trim() || q.value === filled) q.value = filled = REPORTS[which].ask; };
  show();

  // ---------- last summer's program: raw numbers, then compared, then a plan. All made up; Riley is the training sample above. ----------
  const SHEET = [[3, 5.61, 62, 3.81, 1.66], [7, 5.29, 69, 3.58, 1.70], [12, 5.12, 71, 3.52, 1.78], [15, 5.44, 66, 3.70, 1.59], [18, 4.97, 76, 3.38, 1.52], [21, 5.72, 60, 3.88, 1.84], [24, 5.38, 67, 3.66, 1.73], [27, 5.20, 70, 3.49, 1.48]];
  $('turn').innerHTML = `<div><h3>The numbers</h3><table><thead><tr><th>No.</th><th>Shuttle</th><th>Jump</th><th>To first</th><th>Turn</th></tr></thead><tbody>${SHEET.map(r => `<tr${r[0] === 12 ? ' class="me"' : ''}>${r.map((v, i) => `<td>${i === 0 || i === 2 ? v : v.toFixed(2)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
    + `<div><h3>Against their age group</h3><p class="key">No. 12. Line: middle of the group.</p>${[['Shuttle run', '5.12 s', 78, 1], ['Broad jump', '71 in', 67, 1], ['Home to first', '3.52 s', 70, 1], ['Double play turn', '1.78 s', 18, 0]].map(([n, v, w, up]) => `<div class="mini${up ? '' : ' low'}"><span>${n}</span><b>${v}</b><div class="track" style="--w:${w}%;--m:40%"><i></i><u></u></div></div>`).join('')}</div>`
    + '<div class="plan"><h3>The plan</h3><p>Work on first</p><b>Double play turn</b><p>Short-hop wall drills. Set the feet early and skip the false step.</p><dl><div><dt>Now</dt><dd>1.78 s</dd></div><div><dt>Target</dt><dd>1.70 s</dd></div></dl></div>';
  $('stages').onclick = e => { const b = e.target.closest('button'); if (!b) return; $('turn').dataset.on = b.dataset.n; for (const x of $('stages').children) x.setAttribute('aria-pressed', x === b); };
  $('see-training').onclick = () => { which = 'training'; tab = 'Before and after'; show(); };
}
