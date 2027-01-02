// The facility tour: six sample screens that work. Made-up athletes and numbers; the swing video and Jamie's words are real.
// The email and after-camp screens show what we can set up for a facility, so keep the words that way.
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
    $('share').innerHTML = `<div class="poster"><p class="nm">December</p><p class="lead"><b>${txt(lead, saved[lead])}</b><span>${u}<br>${n}</span></p><p class="since">${d} ${u} since ${DATES[0]}</p>${graph(lead, 300, 110)}<div class="rest">${on.filter(k => k !== lead).map(k => `<span><b>${txt(k, saved[k])}</b> ${TESTS[k][1]}<br>${TESTS[k][0]}</span>`).join('')}</div><p class="yours">Your logo here</p></div><div class="flip"><p>Pick what shows</p>${Object.entries(TESTS).map(([k, [t]]) => `<label><input type="checkbox" id="show-${k}" data-show="${k}"${shown[k] ? ' checked' : ''}> ${t}</label>`).join('')}</div>`;
  };
  
  // ---------- who's improving: pick up to three tests ----------
  const ALL = ['Exit velo', 'Throwing', 'Broad jump', 'Shuttle', 'Grounders'], UNIT = ['mph', 'mph', 'in', 'sec', 'of 10']; let picked = [0, 1, 2];
  const TEAM = [ // name, then each test now and its change. A change is written as better (+), worse (-) or 0.
    ['Avery', [49, -1], [50, 3], [60, 6], [5.61, .12], [6, 2]], ['Brooks', [60, 1], [55, 0], [70, 6], [5.2, .2], [10, 4]], ['Carter', [52, 3], [44, 2], [49, -2], [5.88, 0], [7, 1]],
    ['Dani', [63, 2], [58, 2], [74, 4], [5.05, .18], [8, 2]], ['Eli', [57, 2], [52, 1], [66, 6], [5.4, -.06], [9, 3]], ['Harper', [49, 0], [45, 3], [56, 5], [5.7, .15], [10, 5]],
  ];
  // The first screen switches from baseball to a surf camp's skills, or to skills the visitor types in.
  let sport = 'ball'; const SKILLS = [['Ocean Safety', true], ['Pop-Up', true], ['Ride White Water', true], ['Go Down the Line', false]], OWN = [['', true], ['', true], ['', false]];
  const mark = on => `<em class="${on ? 'up' : 'same'}">${on ? 'Got it' : 'Working on it'}</em>`;
  const PICK = () => `<div class="pick" id="sports" role="group" aria-label="Sport">${[['ball', 'Baseball'], ['surf', 'Surf camp'], ['own', 'Yours']].map(([k, n]) => `<button data-sport="${k}" aria-pressed="${k === sport}">${n}</button>`).join('')}</div>`;
  const camp = () => {
    $('group').innerHTML = PICK() + (sport === 'surf'
      ? `<h3>Avery, last day of camp</h3><p>Tap a skill to check it off.</p><div class="skills">${SKILLS.map(([n, on], i) => `<button data-skill="${i}" aria-pressed="${on}"><span>${n}</span>${mark(on)}</button>`).join('')}</div><p class="tally"><b>${SKILLS.filter(x => x[1]).length} of 4</b> skills learned</p>`
      : `<h3>What do you teach?</h3><p>Type in your own skills. Any sport, any camp.</p><div class="skills">${OWN.map(([, on], i) => `<div><input id="own-${i}" maxlength="22" aria-label="Skill ${i + 1}" placeholder="Skill ${i + 1}"><button data-skill="${i}" aria-pressed="${on}" aria-label="Skill ${i + 1}: ${on ? 'got it' : 'working on it'}">${mark(on)}</button></div>`).join('')}</div><a class="btn" id="set-up" href="#contact">Ask us to set it up</a>`);
    if (sport === 'own') OWN.forEach((x, i) => { const box = $(`own-${i}`); box.value = x[0]; box.oninput = () => { x[0] = box.value; }; });
  };
  const group = () => { if (sport !== 'ball') return camp(); $('group').innerHTML = `${PICK()}<h3>Week 8</h3><p>Pick up to three tests.</p><div class="chips">${ALL.map((n, i) => `<button data-test="${i}" aria-pressed="${picked.includes(i)}">${n}</button>`).join('')}</div><table><thead><tr><th>Athlete</th>${picked.map(i => `<th>${ALL[i]}<small>${UNIT[i]}</small></th>`).join('')}</tr></thead><tbody>${TEAM.map(([n, ...v]) => `<tr><td>${n}</td>${picked.map(i => { const [x, d] = v[i], up = i === 3 ? x.toFixed(2) : x, by = Math.abs(d); return `<td><b>${up}</b><i class="${d > 0 ? 'up' : d < 0 ? 'down' : 'same'}">${d > 0 ? (i === 3 ? 'Faster' : 'Up') : d < 0 ? (i === 3 ? 'Slower' : 'Down') : 'Same'}${by ? ' ' + (i === 3 ? by.toFixed(2) : by) : ''}</i></td>`; }).join('')}</tr>`).join('')}</tbody></table>`; };
  $('group').onclick = e => {
    const s = e.target.closest('[data-sport]'), k = e.target.closest('[data-skill]');
    if (s) { sport = s.dataset.sport; group(); $('group').querySelector(`[data-sport=${sport}]`).focus({ preventScroll: true }); return; }
    if (k) { const x = (sport === 'surf' ? SKILLS : OWN)[k.dataset.skill]; x[1] = !x[1]; group(); $('group').querySelector(`[data-skill="${k.dataset.skill}"]`).focus({ preventScroll: true }); return; }
    if (e.target.closest('#set-up')) { const q = $('message'), list = OWN.map(x => x[0].trim()).filter(Boolean); if (!q.value.trim()) q.value = list.length ? `I'd like to see this set up for what we teach: ${list.join(', ')}.` : "I'd like to see this set up for our camp."; return; }
    const b = e.target.closest('[data-test]'); if (!b) return; const i = +b.dataset.test;
    if (picked.includes(i)) { if (picked.length > 1) picked = picked.filter(x => x !== i); } else picked = [...picked.slice(-2), i];
    group(); $('group').querySelector(`[data-test="${i}"]`).focus({ preventScroll: true });
  };

  // ---------- rough notes to a finished email ----------
  let mailAt = 0;
  const mail = () => {
    $('mail').innerHTML = [
      '<h3>Your rough notes</h3><div class="paper"><p>welcome everyone!!</p><p>8 wks hitting + training</p><p>test wk 1, 4, 8</p><p>bring water + glove</p></div><button class="btn" data-go="1">Make the email</button>',
      '<h3>Ready for you</h3><div class="letter"><p class="yours">Your logo here</p><h4>Welcome to the program</h4><p>Eight weeks of hitting and training start soon. We test in weeks 1, 4 and 8, so you can see the growth.</p><p><b>Bring:</b> water and a glove.</p></div><button class="btn" data-go="2">Approve it</button>',
      `<h3>Sent to 30 families</h3><div class="homes" aria-hidden="true">${'<i></i>'.repeat(30)}</div><p>Nothing goes out until you approve it.</p><button class="btn" data-go="0">Start over</button>`,
    ][mailAt];
  };
  $('mail').onclick = e => { const b = e.target.closest('[data-go]'); if (b) { mailAt = +b.dataset.go; mail(); $('mail').querySelector('.btn').focus({ preventScroll: true }); } };

  $('back').innerHTML = `<h3>Remember this one?</h3>${clip('grounder', 'A real practice video: Matthew Nieves charges a ground ball and throws on the run, with the throw traced')}<h4>Good camps to do next</h4><ul><li>Winter hitting<span>Jan</span></li><li>Glove work clinic<span>Feb</span></li><li>Spring break camp<span>Mar</span></li></ul>`; watchClips($('back'));

  // ---------- the tour ----------
  const STEPS = [['family', 'Every family gets a private page', 'Their video, their numbers and what to do at home.'], ['share', 'They share it with your logo', 'Parents choose what gets shared. Friends ask where they train.'], ['group', 'You pick what gets measured', 'Baseball, surf or any sport you teach.'], ['coach', 'Coaches tap it in', 'No messy handwriting to type up later.'], ['mail', 'You send notes, we make the email', 'You approve it before it goes out.'], ['back', 'Bring them back next season', 'A clip from last camp, and what to sign up for next.']];
  let at = 0;
  $('steps').innerHTML = STEPS.map(([k, t, d]) => `<li><button data-s="${k}"><b>${t}</b><span>${d}</span></button></li>`).join('');
  const go = s => {
    at = STEPS.findIndex(x => x[0] === s); $('stage').dataset.on = s;
    for (const p of $('stage').children) p.hidden = p.id !== s;
    for (const b of $('steps').querySelectorAll('button')) b.setAttribute('aria-current', b.dataset.s === s ? 'step' : 'false');
    $('say-step').innerHTML = `<h3>${STEPS[at][1]}</h3><p>${STEPS[at][2]}</p>`; $('where').textContent = `${at + 1} of ${STEPS.length}`; $('prev').disabled = at === 0; $('next').hidden = at === STEPS.length - 1; $('tour-demo').hidden = !$('next').hidden;
  };
  $('steps').onclick = e => { const s = e.target.closest('button')?.dataset.s; if (s) go(s); };
  const move = by => { go(STEPS[(at + by + STEPS.length) % STEPS.length][0]); if ($('say-step').getBoundingClientRect().top < 70) $('say-step').scrollIntoView({ block: 'start' }); };
  $('prev').onclick = () => move(-1); $('next').onclick = () => move(1);
  for (const a of document.querySelectorAll('[data-demo]')) a.addEventListener('click', () => { const q = $('message'); if (!q.value.trim()) q.value = "I'd like to see a demo."; });
  $('coach').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'save') { Object.assign(saved, now); note = $('note').value.trim() || JAMIE; $('note').value = note; family(); share(); go('family'); return; }
    const k = b.dataset.k, [, , , step, lo, hi] = TESTS[k]; now[k] = Math.max(lo, Math.min(hi, Math.round((now[k] + step * b.dataset.by) * 100) / 100)); pick = k;
    b.parentElement.querySelector('output').textContent = txt(k, now[k]);
  };
  $('family').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'to-share') { share(); go('share'); return; } if (!b.dataset.pick) return; pick = b.dataset.pick; tests(); share(); $('family').querySelector(`[data-pick=${pick}]`).focus({ preventScroll: true }); };
  $('share').onchange = e => { const k = e.target.dataset.show; shown[k] = e.target.checked; if (!Object.values(shown).some(Boolean)) shown[k] = true; share(); $(`show-${k}`).focus({ preventScroll: true }); };
  group(); coach(); family(); share(); mail(); go('family');
}
