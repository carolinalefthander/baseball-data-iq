// Menu, news, the blind tryout list and the contact form.
{
  // Where the contact form sends. Paste the web app link from form/contact-form.gs here.
  // While it is empty, the form opens an email to CONTACT_EMAIL instead.
  const FORM_URL = '';
  const CONTACT_EMAIL = 'info@carolinalefthander.com';
  const $ = id => document.getElementById(id);

  // ---------- menu ----------
  const setMenu = open => { $('nav').classList.toggle('open', open); $('menu').setAttribute('aria-expanded', open); $('menu').textContent = open ? 'Close' : 'Menu'; };
  $('menu').onclick = () => setMenu(!$('nav').classList.contains('open'));
  $('nav').onclick = e => { if (e.target.closest('a')) setMenu(false); };
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // ---------- news: edit news.json, newest first. The first one also shows in the bar at the top. ----------
  const make = (tag, text, cls) => { const el = document.createElement(tag); el.textContent = text; if (cls) el.className = cls; return el; };
  // Give an item a "video" and "poster", or "pictures", and it becomes a card. Without them it's a line in the list.
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const plays = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => { if (!on) v.pause(); else if (!calm) v.play().catch(() => {}); }), { threshold: .6 });
  fetch('news.json').then(r => r.json()).then(list => {
    list.forEach(n => {
      const [y, m, d] = n.date.split('-'), when = make('p', `${new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}, ${n.from}`, 'when');
      const a = make('a', n.button), title = make('h3', n.title), text = make('p', n.text); a.href = n.link;
      if (n.video || n.pictures) {
        const card = document.createElement('article'); let top;
        if (n.video) { top = document.createElement('video'); Object.assign(top, { src: n.video, poster: n.poster, muted: true, loop: true, playsInline: true, preload: 'none' }); top.setAttribute('aria-label', n.title); plays.observe(top); top.tabIndex = 0; const flip = () => top.paused ? top.play() : top.pause(); top.onclick = flip; top.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } }; }
        else { top = make('div', '', 'strip'); n.pictures.forEach((p, i) => { const img = new Image(); img.src = p; img.className = 'shot'; img.loading = 'lazy'; img.alt = `${n.title}, sample ${i + 1}`; top.append(img); }); if (n.pictures.length > 1) top.tabIndex = 0; }
        card.append(top, title, when, text, a); $('features').append(card);
      } else {
        const row = document.createElement('div'), side = document.createElement('div'), body = document.createElement('div');
        side.append(title, when); body.append(text, a); row.append(side, body); $('stories').append(row);
      }
    });
    $('news-bar').lastElementChild.textContent = list[0].title; $('news-bar').href = list[0].link; $('news-bar').hidden = false;
  }).catch(() => { $('news').hidden = true; });

  // ---------- blind tryout list ----------
  const LIST = [['M. Braswell', 71.2, 3], ['C. Alvarez', 58.4, 5], ['D. Kirkland', 44.1, 7], ['R. Boone', 66.9, 4], ['J. Whitfield', 82.8, 1], ['T. Sedgwick', 51.3, 6], ['A. Coulter', 74.5, 2], ['P. Nash', 39.7, 8]]; // name, hitting rating, place once graded
  const SAY = ['The order handed in before any grading.', 'Same players, names off the sheet.', 'Ranked on the hitting rating alone. Whitfield goes from fifth to first.'];
  const ladder = $('ladder');
  ladder.innerHTML = LIST.map(([n, r]) => `<li><b></b><span>${n}</span><em>${r.toFixed(1)}</em></li>`).join('');
  const blind = at => {
    ladder.classList.toggle('hide', at === 1);
    LIST.forEach(([, , graded], i) => { const li = ladder.children[i], place = at === 2 ? graded : i + 1; li.style.transform = `translateY(${(place - 1) * 47}px)`; li.firstElementChild.textContent = place; li.lastElementChild.style.visibility = at === 2 ? '' : 'hidden'; li.classList.toggle('win', at === 2 && place === 1); });
    for (const b of $('blind').children) b.setAttribute('aria-pressed', +b.dataset.at === at);
    $('blind-say').textContent = `${SAY[at]} Names and ratings are fictional.`;
  };
  $('blind').onclick = e => { const b = e.target.closest('button'); if (b) blind(+b.dataset.at); };
  blind(0);

  // ---------- ask a question: fills in the contact form below ----------
  $('ideas').onclick = e => { const b = e.target.closest('button'); if (b) { $('question').value = b.textContent; $('question').focus({ preventScroll: true }); } };
  $('ask-form').onsubmit = e => { e.preventDefault(); $('message').value = $('question').value.trim(); $('contact').scrollIntoView(); $('first').focus({ preventScroll: true }); };

  // ---------- contact form ----------
  const form = $('contact-form'), status = $('contact-status');
  form.onsubmit = async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    if (!FORM_URL) {
      const text = `Name: ${f.first_name} ${f.last_name}\nEmail: ${f.email}\nPhone: ${f.phone}\nOrganization or team: ${f.organization}\nRole: ${f.role}\n\n${f.message}`;
      location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Question for Baseball Data IQ')}&body=${encodeURIComponent(text)}`;
      status.textContent = `Your email app should open with your message ready to send. If it doesn't, write to ${CONTACT_EMAIL}.`;
      return;
    }
    const button = form.querySelector('button'); button.disabled = true; status.textContent = 'Sending...';
    try {
      const reply = await fetch(FORM_URL, { method: 'POST', body: JSON.stringify(f) });
      if (!(await reply.json()).ok) throw new Error('not sent');
      form.reset(); status.textContent = "Thanks, we got it. We'll write back soon.";
    } catch { status.textContent = `That didn't go through. Please email ${CONTACT_EMAIL}.`; }
    button.disabled = false;
  };
}
