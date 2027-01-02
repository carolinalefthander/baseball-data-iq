// The sample reports visitors tap through. Season and training numbers come from our own sample reports.
// Players are compared only with their own team or program. Don't add comparisons from ranking or scouting services.
{
  const $ = id => document.getElementById(id);
  const nums = list => `<div class="nums">${list.map(([v, n]) => `<div><b>${v}</b><span>${n}</span></div>`).join('')}</div>`;
  // name, mark, group middle, group best, rank note. The bar runs from the worst side to the group's best; the line is the middle.
  const versus = (list, key) => `<p class="key">${key}</p><div class="bars">${list.map(([n, mark, mid, best, note]) => {
    const f = s => parseFloat(s), at = 40 + 60 * (f(mark) - f(mid)) / (f(best) - f(mid));
    return `<div class="bar"><span>${n}</span><b>${mark}</b><div class="track" style="--w:${Math.max(4, Math.min(100, at))}%;--m:40%"><i></i><u></u></div><small>${note}</small></div>`;
  }).join('')}</div>`;
  const work = list => `<p>In order. Tap one to see the plan.</p><div style="margin-top:16px">${list.map(([t, why, plan], i) => `<details${i ? '' : ' open'}><summary>${t}</summary><p>${why}</p><p>${plan}</p></details>`).join('')}</div>`;

  const TEAM = [ // name, number, role, overall, hitting, pitching, fielding, AVG, OBP, SLG, strike %, fielding %
    ['Brooks', 7, '2B, P', 84.6, 90.0, 78.3, 84.8, '.597', '.677', '.861', 57.6, '.964'],
    ['Parker', 23, 'C, 1B, P', 83.4, 82.9, 81.4, 87.0, '.414', '.573', '.957', 56.8, '.913'],
    ['Davis', 12, 'C, P', 76.9, 70.0, 76.0, 89.2, '.422', '.527', '.556', 57.9, ''],
    ['Reed', 5, '3B, P', 76.8, 81.5, 69.2, 80.0, '.524', '.610', '.683', 55.6, '.884'],
    ['Cooper', 2, 'SS, P', 74.0, 80.3, 62.1, 80.7, '.481', '.617', '.633', 53.7, '.852'],
    ['Miller', 9, 'CF, P', 66.7, 70.5, 54.9, 77.1, '.394', '.533', '.592', 53.3, '.885'],
    ['Walker', 18, '1B, P', 64.9, 67.5, 58.6, 69.6, '.440', '.517', '.520', 52.0, '.792'],
    ['Hayes', 14, 'OF, P', 60.7, 57.9, 52.1, 77.1, '.291', '.480', '.309', 50.5, '.933'],
    ['Foster', 3, 'OF, P', 58.5, 60.3, 45.8, 73.3, '.344', '.474', '.410', 48.1, '.889'],
  ];
  let sort = 3, open = 'Brooks';
  const table = () => `<p>Tap a heading to re-rank the team. Tap a player for the numbers behind it.</p><table style="margin-top:12px"><thead><tr><th>Player</th>${['Overall', 'Hit', 'Pitch', 'Field'].map((n, i) => `<th${sort === i + 3 ? ' aria-sort="descending"' : ''}><button data-sort="${i + 3}">${n}</button></th>`).join('')}</tr></thead><tbody>${[...TEAM].sort((a, b) => b[sort] - a[sort]).map(p => `<tr><td><button data-open="${p[0]}" aria-expanded="${open === p[0]}">${p[0]}</button></td>${[3, 4, 5, 6].map(i => `<td${i === sort ? ' class="on"' : ''}>${p[i].toFixed(1)}</td>`).join('')}</tr>${open === p[0] ? `<tr class="more"><td colspan="5">No. ${p[1]}, ${p[2]}. Hit ${p[7]} with a ${p[8]} on-base and ${p[9]} slugging. Threw ${p[10]}% strikes.${p[11] ? ` Fielded ${p[11]}.` : ''}</td></tr>` : ''}`).join('')}</tbody></table>`;

  const REPORTS = {
    player: { tab: 'One player', name: 'Sample player, 11U', about: 'Second base and right-handed pitcher. Full season.', tabs: {
      Summary: () => nums([['.680', 'on-base'], ['1.510', 'OPS'], ['6.2%', 'strikeouts'], ['64', 'mph top fastball']]) + '<p>A contact hitter who gets on base at the top of the order and still drives in runs, with a strong arm on the mound. Two things would take this player up a level: lifting the ball, and throwing strike one.</p><h4>On this team</h4>' + versus([['On-base', '.680', '.533', '.680', '1st of 9'], ['OPS', '1.510', '1.124', '1.530', '2nd of 9'], ['Strikes thrown', '57.6%', '53.7', '57.9', '2nd of 9']], 'Line = middle of the nine regulars on the sample team. Full bar = best on the team.'),
      Hitting: () => nums([['44', 'hits in 72 at-bats'], ['14', 'extra-base hits'], ['18', 'walks'], ['26', 'stolen bases']]) + versus([['Batting average', '.610', '.440', '.610', '1st of 9'], ['On-base', '.680', '.533', '.680', '1st of 9'], ['Slugging', '.830', '.592', '.957', '2nd of 9'], ['OPS', '1.510', '1.124', '1.530', '2nd of 9']], 'Line = middle of the nine regulars on the sample team. Full bar = best on the team.'),
      Pitching: () => nums([['64', 'mph top fastball'], ['30', 'strikeouts in 24 innings'], ['57.6%', 'strikes'], ['18', 'walks']]) + versus([['Strikes thrown', '57.6%', '53.7', '57.9', '2nd of 9'], ['Strikeouts', '30', '26', '37', 'Tied for 3rd'], ['Walks and hit batters per 6 innings', '5.75', '7.09', '5.29', '3rd, lower is better'], ['Walks and hits per inning', '2.10', '2.10', '1.41', 'Right in the middle']], 'Line = middle of the nine regulars on the sample team. Full bar = best on the team.') + '<p style="margin-top:20px">The arm is ahead of the results. Misses to the arm side put runners on and run up the pitch count.</p>',
      'Work on next': () => work([
        ['Turn doubles into home runs', '12 doubles, 2 triples and no home runs. The swing is level and hits line drives.', 'Work toward a slight upward path, and meet inside fastballs 2 to 3 inches farther out front. Medicine ball throws and front-leg block drills add bat speed. Keep the flat swing with two strikes.'],
        ['Throw strike one', 'At 64 mph, hitters rarely square up the first pitch, but too many at-bats start behind.', 'Attack the middle of the zone on the first pitch. Check that the front foot lands in line with the plate, so the fastball stops sailing inside to righties.'],
        ['Add a changeup', 'Better hitters sit on the fastball.', 'Build a circle changeup that is 8 to 10 mph slower, thrown with the same arm speed.']]) } },
    training: { tab: 'Training', name: 'Sample athlete', about: 'Summer strength, speed and glove program. 30 athletes tested.', tabs: {
      'Before and after': () => nums([['9.2%', 'faster shuttle'], ['20%', 'more rotational power'], ['9.6%', 'faster home to first'], ['11.6%', 'faster glove to glove']]) + `<div class="bars">${[['Pro agility shuttle', '4.98 s', '4.52 s', 9.2], ['Medicine ball toss', "27' 10\"", "33' 5\"", 20.1], ['Home to first', '3.54 s', '3.20 s', 9.6], ['Home to second', '7.17 s', '6.82 s', 4.9], ['Shortstop to first, glove to glove', '1.90 s', '1.68 s', 11.6], ['Double play turn', '1.73 s', '1.68 s', 2.9]].map(([n, a, b, p]) => `<div class="bar"><span>${n}</span><b>${b}</b><div class="track" style="--w:${p / 20.1 * 100}%"><i></i></div><small>${p}% better, was ${a}</small></div>`).join('')}</div><p style="margin-top:20px">Throwing from short held at 59 mph.</p>`,
      'Against the group': () => versus([['30-yard dash', '4.42 s', '5.05', '4.42', '1st'], ['Shuttle', '4.52 s', '5.54', '4.52', '1st'], ['Broad jump', '84 in', '69', '84', '1st'], ['Chin-ups', '9', '2.5', '9', '1st'], ['Throw from short', '59 mph', '50.5', '61', '3rd'], ['Home to first', '3.20 s', '3.70', '3.11', '3rd'], ['Fastball', '59 mph', '49.5', '62', '4th'], ['Outfield throw', '57 mph', '52', '63', 'Top 31%'], ['Double play turn', '1.68 s', '1.62', '1.25', '15th, the one to fix']], 'Line = middle of the 30-athlete group. Full bar = best in the group.'),
      'Work on next': () => work([
        ['Quicker double play turn', '1.68 seconds against a group average of 1.62. The only test below the middle.', 'Rapid short-hop wall drills and setting the feet early at second. Cut the false step before the flip. Goal: under 1.45 seconds.'],
        ['Even out both sides', "The right-side toss went 33' 5\". The left went 27' 9\".", 'Add left-side medicine ball scoop tosses and anti-rotation presses to build the weaker side and protect the back.'],
        ['Throw harder from the outfield', '57 mph, 2 mph less than from short.', 'Work on crow-hop footwork toward the target so the speed in the legs reaches the ball. Goal: 62 mph.']]) } },
    team: { tab: 'A team', name: 'Sample team', about: 'Fall and spring combined. 39 games, 19 players tracked.', tabs: {
      Rankings: table,
      'Team numbers': () => nums([['.441', 'team average'], ['.544', 'team on-base'], ['230', 'stolen bases'], ['.908', 'fielding']]) + '<h4>What it means</h4><p>This team hits and runs. Free passes and throwing errors give runs back: 157 walks, 32 hit batters and 47 errors across the year.</p>',
      'Work on next': () => work([
        ['Cut the free passes', '7.5 walks and hit batters for every 6 innings.', 'Get first-pitch strikes above 60%, and teach pitchers to miss away instead of inside.'],
        ['Battle with two strikes', 'Strikeouts bunch up in three bats: Hayes 25.0%, Parker 22.9% and Miller 20.7%.', 'Live batting practice that starts with two strikes. Choke up, and drive the outside pitch the other way.'],
        ['Clean up infield throws', '47 errors on 510 chances.', 'Off-season footwork toward first, quicker transfers and better cutoff positions.']]) } },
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
    else if (d.sort) sort = +d.sort;
    else if (d.open) open = open === d.open ? '' : d.open;
    else return;
    const slide = document.querySelector('.tabs').scrollLeft; show(); if (!d.which) document.querySelector('.tabs').scrollLeft = slide;
    const [k, v] = Object.entries(d)[0]; document.querySelector(`[data-${k}="${v}"]`)?.focus({ preventScroll: true });
  };
  $('which').onclick = $('report').onclick = press;
  show();
}
