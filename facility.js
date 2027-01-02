// "Coaches type it once": a coach's phone, the family page it updates and the picture to share. Made-up athlete.
{
  const $ = id => document.getElementById(id), DATES = ['Oct 10', 'Nov 14', 'Dec 19'];
  const TESTS = { // name, unit, earlier numbers, step, smallest, largest, is lower better
    velo: ['Exit velo', 'mph', [55, 58], 1, 40, 75], jump: ['Broad jump', 'in', [64, 66], 1, 48, 84], first: ['Home to first', 'sec', [3.62, 3.55], .01, 3, 4.2, true],
  };
  const now = { velo: 60, jump: 69, first: 3.48 }, saved = { ...now }, shown = { velo: true, jump: true, first: true };
  let pick = 'velo';
  const txt = (k, v) => k === 'first' ? v.toFixed(2) : String(v);
  const change = k => { const [, , [a], , , , low] = TESTS[k], d = saved[k] - a, good = low ? d < 0 : d > 0; return [`${d > 0 ? '+' : d < 0 ? '−' : ''}${txt(k, Math.abs(d))}`, Math.abs(d) < .001 ? '' : good ? 'good' : 'bad']; };
  const graph = (k, w = 300, h = 120) => {
    const v = [...TESTS[k][2], saved[k]], lo = Math.min(...v), hi = Math.max(...v), y = n => h - 32 - (n - lo) / (hi - lo || 1) * (h - 66), x = i => 24 + i * (w - 48) / 2;
    return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${TESTS[k][0]}: ${v.map(n => txt(k, n)).join(', then ')}"><polyline points="${v.map((n, i) => `${x(i)},${y(n)}`).join(' ')}"/>${v.map((n, i) => `<circle cx="${x(i)}" cy="${y(n)}" r="5"/><text x="${x(i)}" y="${y(n) - 12}" class="v">${txt(k, n)}</text><text x="${x(i)}" y="${h - 6}">${DATES[i]}</text>`).join('')}</svg>`;
  };
  const JAMIE = 'Almost perfect once the front foot lands. Keep your head back on the step to add bat speed.'; // Jamie's real feedback on this swing
  let note = JAMIE;
  const coach = () => { $('coach').innerHTML = `<h3>Today's session</h3><p>${DATES[2]}</p><div class="sent"><img src="assets/swing.jpg" alt=""><span>Swing video added</span></div><label for="note">Your note to the family</label><textarea id="note" rows="4" maxlength="240"></textarea>${Object.entries(TESTS).map(([k, [n, u]]) => `<div class="enter"><span>${n}<small>${u}</small></span><button data-k="${k}" data-by="-1" aria-label="${n} down">−</button><output>${txt(k, now[k])}</output><button data-k="${k}" data-by="1" aria-label="${n} up">+</button></div>`).join('')}<button class="btn" id="save">Save and send to family</button>`; $('note').value = note; };
  const family = () => {
    $('family').innerHTML = `<h3>December report</h3>${clip('swing', "A real Swing Check: Bryan Nieves in the cage, with Jamie Hemingway's feedback on the video")}<blockquote><img src="assets/jamie.jpg" alt="Jamie Hemingway"${note === JAMIE ? '' : ' hidden'}><div><p id="said"></p><cite>${note === JAMIE ? 'Jamie Hemingway, former pro' : 'Your coach'}</cite></div></blockquote><p class="tip"><b>At home</b> Step and pull your hands back together. Slow, no bat.</p><div id="tests"></div><button class="btn" id="to-share">Share the numbers</button>`;
    $('said').textContent = note; tests(); watchClips($('family'));
  };
  const tests = () => { $('tests').innerHTML = `<h4>The numbers</h4>${Object.entries(TESTS).map(([k, [n, u]]) => { const [d, c] = change(k); return `<button class="row" data-pick="${k}" aria-pressed="${k === pick}"><span>${n}<small>${u}</small></span><b>${txt(k, saved[k])}</b><em class="${c}">${d}</em></button>`; }).join('')}${graph(pick)}`; };
  const share = () => {
    const on = Object.keys(TESTS).filter(k => shown[k]), lead = on.includes(pick) ? pick : on[0], [n, u] = TESTS[lead], [d] = change(lead);
    $('share').innerHTML = `<div class="poster"><p class="nm">December</p><p class="lead"><b>${txt(lead, saved[lead])}</b><span>${u}<br>${n}</span></p><p class="since">${d} ${u} since ${DATES[0]}</p>${graph(lead, 300, 110)}<div class="rest">${on.filter(k => k !== lead).map(k => `<span><b>${txt(k, saved[k])}</b> ${TESTS[k][1]}<br>${TESTS[k][0]}</span>`).join('')}</div><img src="assets/logo.png" alt="Baseball Data IQ" width="92" height="34"></div><div class="flip"><p>Pick what shows</p>${Object.entries(TESTS).map(([k, [t]]) => `<label><input type="checkbox" id="show-${k}" data-show="${k}"${shown[k] ? ' checked' : ''}> ${t}</label>`).join('')}</div>`;
  };
  const go = s => { $('stage').dataset.on = s; for (const b of $('step').children) b.setAttribute('aria-pressed', b.dataset.s === s); };
  $('step').onclick = e => { const s = e.target.closest('button')?.dataset.s; if (s) go(s); };
  $('coach').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'save') { Object.assign(saved, now); note = $('note').value.trim() || JAMIE; $('note').value = note; family(); share(); go('family'); return; }
    const k = b.dataset.k, [, , , step, lo, hi] = TESTS[k]; now[k] = Math.max(lo, Math.min(hi, Math.round((now[k] + step * b.dataset.by) * 100) / 100)); pick = k;
    b.parentElement.querySelector('output').textContent = txt(k, now[k]);
  };
  $('family').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'to-share') { share(); go('share'); return; } if (!b.dataset.pick) return; pick = b.dataset.pick; tests(); share(); $('family').querySelector(`[data-pick=${pick}]`).focus({ preventScroll: true }); };
  $('share').onchange = e => { const k = e.target.dataset.show; shown[k] = e.target.checked; if (!Object.values(shown).some(Boolean)) shown[k] = true; share(); $(`show-${k}`).focus({ preventScroll: true }); };
  coach(); family(); share();
}
