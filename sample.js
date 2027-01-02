// The made-up team behind the sample reports and the lineup builder. Every name and number here is invented.
// Keep it that way: no real players, no numbers from other sites or apps.
const SAMPLE = (() => {
  const GAMES = 32;
  // name, number, spots, at-bats, hits, doubles, triples, homers, walks, strikeouts, steals, innings, pitching strikeouts, walks, hit batters, hits allowed, strike %, chances, errors
  const LIST = [ // in the batting order the coach turned in
    ['Ramsey', 4, 'CF, P', 81, 24, 3, 2, 0, 8, 17, 21, 14, 13, 11, 2, 15, 55.1, 38, 3],
    ['Okafor', 17, '1B, P', 78, 27, 8, 1, 4, 9, 15, 4, 18, 21, 10, 1, 19, 58.4, 131, 5],
    ['Ellis', 11, '2B, P', 84, 37, 9, 3, 0, 14, 9, 17, 31, 39, 12, 3, 26, 61.8, 74, 4],
    ['Dunleavy', 30, '3B, P', 76, 20, 5, 0, 2, 7, 21, 2, 12, 12, 9, 3, 14, 53.6, 49, 8],
    ['Sato', 8, 'SS, P', 83, 33, 6, 2, 1, 12, 8, 19, 22, 25, 7, 1, 18, 63.1, 88, 7],
    ['Brandt', 22, 'C', 72, 22, 6, 0, 1, 15, 13, 3, 9, 8, 6, 1, 10, 56.2, 142, 4],
    ['Pruitt', 15, 'LF, P', 70, 17, 3, 1, 0, 9, 16, 8, 11, 9, 10, 2, 13, 52.0, 27, 3],
    ['Vance', 2, 'RF, P', 66, 19, 2, 0, 0, 16, 11, 12, 10, 10, 8, 1, 12, 54.3, 23, 1],
    ['Keller', 26, 'OF, P', 64, 15, 4, 0, 0, 6, 14, 5, 8, 6, 7, 2, 11, 50.9, 19, 2],
  ];
  const INDEX = { Ramsey: 49, Okafor: 58, Ellis: 70, Dunleavy: 41, Sato: 65, Brandt: 54, Pruitt: 42, Vance: 53, Keller: 39 }; // sample Offensive Impact Index, 0 to 100
  const players = LIST.map(([name, no, role, ab, h, d, t, hr, bb, so, sb, ip, k, w, hb, ha, strikes, tc, err]) => {
    const avg = h / ab, obp = (h + bb) / (ab + bb), slg = (h + d + 2 * t + 3 * hr) / ab;
    return { name, index: INDEX[name], no, role, ab, h, d, t, hr, bb, so, sb, ip, k, w, hb, strikes, tc, err, avg, obp, slg, ops: obp + slg, krate: so / (ab + bb) * 100, whip: (w + ha) / ip, free: (w + hb) / ip * 6, fld: 1 - err / tc };
  });
  // simple 0 to 100 ratings for the demo, mixed 45/35/20 like the site says
  const scale = (v, lo, hi) => Math.max(0, Math.min(100, 40 + 55 * (v - lo) / (hi - lo)));
  for (const p of players) {
    p.hit = scale(p.ops, .6, 1.15); p.pitch = (scale(p.strikes, 50, 63) + scale(-p.whip, -2.3, -1.2)) / 2; p.field = scale(p.fld, .82, .98);
    p.all = .45 * p.hit + .35 * p.pitch + .2 * p.field;
  }
  return { GAMES, players };
})();
