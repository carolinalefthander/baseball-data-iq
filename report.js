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
  const work = list => `<p>In order. Tap one to see the plan.</p><div style="margin-top:16px">${list.map(([t, why, plan], i) => `<details${i ? '' : ' open'}><summary>${t}</summary><p>${why}</p><p>${plan}</p></details>`).join('')}</div>`;

  // ---------- the sample team, from sample.js ----------
  const T = SAMPLE.players, me = T.find(p => p.name === 'Ellis'), no0 = v => v.toFixed(3).replace(/^0/, ''), one = v => v.toFixed(1);
  const sum = f => T.reduce((n, p) => n + f(p), 0);
  const ROW = { avg: ['Batting average', no0], obp: ['On-base', no0], slg: ['Slugging', no0], ops: ['OPS', no0], krate: ['Strikeout rate', v => one(v) + '%', 1], strikes: ['Strikes thrown', v => one(v) + '%'], k: ['Strikeouts', String], free: ['Walks and hit batters per 6 innings', v => v.toFixed(2), 1], whip: ['Walks and hits per inning', v => v.toFixed(2), 1] };
  const inTeam = keys => versus(keys.map(k => {
    const [n, f, low] = ROW[k], v = T.map(p => p[k]).sort((a, b) => low ? a - b : b - a), at = v.indexOf(me[k]) + 1;
    return [n, f(me[k]), f(v[4]), f(v[0]), `${at}${['st', 'nd', 'rd'][at - 1] || 'th'} of 9${low ? ', lower is better' : ''}`];
  }), 'Line = middle of the nine regulars on the sample team. Full bar = best on the team.');
  let sort = 'all', open = 'Ellis';
  const COLS = { all: 'Overall', hit: 'Hit', pitch: 'Pitch', field: 'Field' };
  const table = () => `<p>Tap a heading to re-rank the team. Tap a player for the numbers behind it.</p><table style="margin-top:12px"><thead><tr><th>Player</th>${Object.entries(COLS).map(([k, n]) => `<th${sort === k ? ' aria-sort="descending"' : ''}><button data-sort="${k}">${n}</button></th>`).join('')}</tr></thead><tbody>${[...T].sort((a, b) => b[sort] - a[sort]).map(p => `<tr><td><button data-open="${p.name}" aria-expanded="${open === p.name}">${p.name}</button></td>${Object.keys(COLS).map(k => `<td${k === sort ? ' class="on"' : ''}>${one(p[k])}</td>`).join('')}</tr>${open === p.name ? `<tr class="more"><td colspan="5">No. ${p.no}, ${p.role}. Hit ${no0(p.avg)} with a ${no0(p.obp)} on-base and ${no0(p.slg)} slugging. Threw ${one(p.strikes)}% strikes. Fielded ${no0(p.fld)}.</td></tr>` : ''}`).join('')}</tbody></table>`;

  const ip = sum(p => p.ip), walks = sum(p => p.w), plunked = sum(p => p.hb), errors = sum(p => p.err), chances = sum(p => p.tc);
  const TESTS = [['Shuttle run', '5.41 s', '5.12 s'], ['Medicine ball toss', "21' 4\"", "24' 7\"", 256, 295], ['Home to first', '3.71 s', '3.52 s'], ['Broad jump', '66 in', '71 in'], ['Glove to glove, short to first', '1.94 s', '1.79 s'], ['Double play turn', '1.82 s', '1.78 s']]
    .map(([n, a, b, x = parseFloat(a), y = parseFloat(b)]) => [n, a, b, Math.abs(y - x) / x * 100]), most = Math.max(...TESTS.map(t => t[3]));

  const REPORTS = {
    player: { tab: 'One player', name: 'Ellis, 11U', about: 'Second base and right-handed pitcher. Full season.', tabs: {
      Summary: () => nums([[no0(me.obp), 'on-base'], [no0(me.ops), 'OPS'], [one(me.krate) + '%', 'strikeouts'], ['58', 'mph top fastball']]) + '<p>A contact hitter who gets on base and finds the gaps, and one of the best strike throwers on the team. Two things would take this player up a level: lifting the ball, and winning the first pitch.</p><h4>On this team</h4>' + inTeam(['obp', 'ops', 'strikes']),
      Hitting: () => nums([[me.h, `hits in ${me.ab} at-bats`], [me.d + me.t + me.hr, 'extra-base hits'], [me.bb, 'walks'], [me.sb, 'stolen bases']]) + inTeam(['avg', 'obp', 'slg', 'krate']),
      Pitching: () => nums([['58', 'mph top fastball'], [me.k, `strikeouts in ${me.ip} innings`], [one(me.strikes) + '%', 'strikes'], [me.w, 'walks']]) + inTeam(['strikes', 'k', 'free', 'whip']),
      'Work on next': () => work([
        ['Turn doubles into home runs', `${me.d} doubles, ${me.t} triples and no home runs. The swing is level and hits line drives.`, 'Work toward a slight upward path, and meet inside fastballs a little farther out front. Medicine ball throws and front-leg block drills add bat speed. Keep the flat swing with two strikes.'],
        ['Win the first pitch', 'Only 52% of first pitches are strikes, so too many at-bats start behind.', 'Attack the middle of the zone on the first pitch. Check that the front foot lands in line with the plate.'],
        ['Add a changeup', 'Better hitters sit on the fastball.', 'Build a circle changeup that is 8 to 10 mph slower, thrown with the same arm speed.']]) } },
    training: { tab: 'Training', name: 'Riley, age 12', about: 'Eight weeks of strength, speed and glove work. 24 athletes.', tabs: {
      'Before and after': () => nums([['15%', 'more rotational power'], ['7.7%', 'faster glove to glove'], ['7.6%', 'longer broad jump'], ['5.4%', 'faster shuttle']]) + `<div class="bars">${TESTS.map(([n, a, b, p]) => `<div class="bar"><span>${n}</span><b>${b}</b><div class="track" style="--w:${p / most * 100}%"><i></i></div><small>${one(p)}% better, was ${a}</small></div>`).join('')}</div>`,
      'Against the group': () => versus([['Shuttle run', '5.12 s', '5.38', '4.97', '4th of 24'], ['Broad jump', '71 in', '67', '76', '5th of 24'], ['Home to first', '3.52 s', '3.66', '3.38', '6th of 24'], ['Throw from short', '54 mph', '51', '59', '7th of 24'], ['Double play turn', '1.78 s', '1.70', '1.48', '16th, the one to fix']], 'Line = middle of the 24-athlete group. Full bar = best in the group.'),
      'Work on next': () => work([
        ['Quicker double play turn', '1.78 seconds against 1.70 for the middle of the group.', 'Rapid short-hop wall drills and setting the feet early at second. Cut the false step before the flip. Goal: 1.65 seconds.'],
        ['Even out both sides', "The right-side toss went 24' 7\". The left went 21' 2\".", 'Add left-side medicine ball scoop tosses and anti-rotation presses to build the weaker side.'],
        ['Throw harder across the diamond', '54 mph from short, a little above the middle of the group.', 'Work on footwork toward the target so the speed in the legs reaches the ball. Goal: 57 mph.']]) } },
    team: { tab: 'A team', name: 'Sample team, 11U', about: `Nine regulars, ${SAMPLE.GAMES} games.`, tabs: {
      Rankings: table,
      'Team numbers': () => nums([[no0(sum(p => p.h) / sum(p => p.ab)), 'team average'], [no0(sum(p => p.h + p.bb) / sum(p => p.ab + p.bb)), 'team on-base'], [sum(p => p.sb), 'stolen bases'], [no0(1 - errors / chances), 'fielding']]) + `<h4>What it means</h4><p>This team gets on base and runs. Free passes give some of it back: ${walks} walks and ${plunked} hit batters in ${ip} innings.</p>`,
      'Work on next': () => work([
        ['Cut the free passes', `${one((walks + plunked) / ip * 6)} walks and hit batters for every 6 innings.`, 'Get first-pitch strikes above 60%, and teach pitchers to miss away instead of inside.'],
        ['Battle with two strikes', `Strikeouts bunch up in a few bats, led by Dunleavy at ${one(T.find(p => p.name === 'Dunleavy').krate)}%.`, 'Live batting practice that starts with two strikes. Choke up, and drive the outside pitch the other way.'],
        ['Clean up infield throws', `${errors} errors on ${chances} chances.`, 'Footwork toward first, quicker transfers and better cutoff positions.']]) } },
  };

  let which = 'player', tab = 'Summary';
  const show = () => {
    const r = REPORTS[which];
    $('which').innerHTML = Object.entries(REPORTS).map(([k, v]) => `<button data-which="${k}" aria-pressed="${k === which}">${v.tab}</button>`).join('');
    $('report').innerHTML = `<div class="who"><h3>${r.name}</h3><p>${r.about}</p></div><div class="tabs" role="tablist">${Object.keys(r.tabs).map(t => `<button role="tab" data-tab="${t}" aria-selected="${t === tab}">${t}</button>`).join('')}</div><div class="pane" role="tabpanel" aria-label="${tab}">${r.tabs[tab]()}</div>`;
  };
  const press = e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.which) { which = d.which; tab = Object.keys(REPORTS[which].tabs)[0]; }
    else if (d.tab) tab = d.tab;
    else if (d.sort) sort = d.sort;
    else if (d.open) open = open === d.open ? '' : d.open;
    else return;
    const slide = document.querySelector('.tabs').scrollLeft; show(); if (!d.which) document.querySelector('.tabs').scrollLeft = slide;
    const [k, v] = Object.entries(d)[0]; document.querySelector(`[data-${k}="${v}"]`)?.focus({ preventScroll: true });
  };
  $('which').onclick = $('report').onclick = press;
  show();
}
