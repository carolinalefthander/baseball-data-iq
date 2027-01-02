// Menu, news and the contact form.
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

  // ---------- news: edit news.json, newest first. ----------
  const make = (tag, text, cls) => { const el = document.createElement(tag); el.textContent = text; if (cls) el.className = cls; return el; };
  // Give an item a "video" (the name of an mp4 and jpg in assets, plus "sound": true if it has any) or "pictures", and it becomes a card. Without them it's a line in the list.
  // The News section and its menu link stay hidden while this is false.
  const SHOW_NEWS = false;
  if (SHOW_NEWS) fetch('news.json').then(r => r.json()).then(list => {
    list.forEach(n => {
      const [y, m, d] = n.date.split('-'), when = make('p', `${new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}, ${n.from}`, 'when');
      const a = make('a', n.button), title = make('h3', n.title); a.href = n.link;
      if (n.video || n.pictures) {
        const card = document.createElement('article'); let top;
        if (n.video) { top = document.createElement('div'); top.innerHTML = clip(/^[a-z-]+$/.test(n.video) ? n.video : '', ''); top.querySelector('video').setAttribute('aria-label', n.title); if (!n.sound) top.querySelector('.sound').remove(); }
        else { top = make('div', '', 'strip'); n.pictures.forEach((p, i) => { const img = new Image(); img.src = p; img.className = 'shot'; img.loading = 'lazy'; img.alt = `${n.title}, sample ${i + 1}`; top.append(img); }); if (n.pictures.length > 1) top.tabIndex = 0; }
        card.append(top, title, when, a); $('features').append(card); watchClips(card);
      } else {
        const row = document.createElement('div'), side = document.createElement('div'), body = document.createElement('div');
        side.append(title, when); body.append(a); row.append(side, body); $('stories').append(row);
      }
    });
    $('news').hidden = $('nav').querySelector('[href="#news"]').hidden = false;
  }).catch(() => {});

  $('hero-clip').innerHTML = clip('field', 'A real swing review: Bryan Nieves in batting practice, with the ball traced'); watchClips($('hero-clip'));
  // ---------- players and teams: one tool at a time ----------
  $('tools').onclick = e => { const b = e.target.closest('button'); if (!b) return; for (const x of $('tools').children) { x.setAttribute('aria-pressed', x === b); $(x.dataset.show).hidden = x !== b; } };

  $('band-clip').innerHTML = clip('double', 'A real highlight reel: Matthew Nieves hits a double, with the ball traced'); watchClips($('band-clip'));

  // ---------- contact form ----------
  const form = $('contact-form'), status = $('contact-status');
  form.onsubmit = async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    if (!FORM_URL) {
      const text = `${f.message}\n\n${f.first_name}\n${f.email}`;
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
