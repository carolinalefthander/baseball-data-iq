// Baseball analytics site: menu, header, name-blind ladder, lineup toggle and contact form.
{
  // Where the contact form sends. Paste the web app link from form/contact-form.gs here.
  // While it is empty, the form opens an email to CONTACT_EMAIL instead.
  const FORM_URL = '';
  const CONTACT_EMAIL = 'info@carolinalefthander.com';

  const $ = id => document.getElementById(id);
  const clamp = x => Math.max(0, Math.min(1, x));
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  // ---------- menu ----------
  const menu = $('menu');
  const setMenu = open => {
    menu.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) $('menu-close').focus(); else $('menu-open').focus({ preventScroll: true });
  };
  $('menu-open').onclick = () => setMenu(true);
  $('menu-close').onclick = $('menu-shade').onclick = () => setMenu(false);
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

  // ---------- header: shrinks after 120px, hides on the way down ----------
  const header = $('site-header'), logo = header.querySelector('img');
  let lastY = 0;
  const moveHeader = () => {
    const y = scrollY, small = y > 120;
    header.style.height = small ? '64px' : '80px';
    header.style.borderColor = small ? '#2C363E' : 'transparent';
    header.style.transform = small && y > lastY && y > 200 ? 'translateY(-100%)' : '';
    logo.style.height = small ? '24px' : '30px';
    lastY = y;
  };

  // ---------- ladder: names hidden, graded, then re-ranked as you scroll ----------
  const PLAYERS = [ // starting place, place after grading (same order as the rows in index.html)
    [1, 3], [2, 5], [3, 7], [4, 4], [5, 1], [6, 6], [7, 2], [8, 8],
  ];
  const ladder = $('ladder'), card = ladder.firstElementChild;
  const [top, list, foot] = card.children;
  const title = top.firstElementChild, bar = top.querySelector('.bg-amber'), note = foot.firstElementChild;
  const STAGES = [
    [0.1, "THE COACH'S LIST", '#B23A2F', 'Order submitted before any grading'],
    [0.32, 'NAMES REMOVED', '#7C8B96', 'Identifiers stripped from the sheet'],
    [0.55, 'GRADED BLIND', '#E0A32F', 'Re-sorted on offensive impact rating alone'],
    [2, 'THE ORDER THAT CAME BACK', '#E0A32F', 'Four players moved three spots or more'],
  ];
  const hint = $('scroll-hint');
  let hintDone = false;
  const moveLadder = () => {
    const box = ladder.getBoundingClientRect();
    const p = still.matches ? 1 : clamp((innerHeight - box.top) / (innerHeight + box.height));
    const stage = STAGES.findIndex(s => p < s[0]);
    const [, name, color, text] = STAGES[stage];
    title.textContent = name; title.style.color = color; note.textContent = text;
    bar.style.width = p * 100 + '%';
    PLAYERS.forEach(([from, to], i) => {
      const [rank, who, score, arrow] = list.children[i].children, row = list.children[i];
      const place = from + (to - from) * clamp((p - 0.32) / 0.23);
      const cover = clamp((p - 0.1 - i * 0.02) / 0.2) * (1 - clamp((p - 0.55 - i * 0.02) / 0.2));
      const best = to === 1 && p > 0.5;
      row.style.transform = `translateY(${(place - 1) * 39}px)`;
      for (const c of ['bg-amber/5', 'border-l-2', 'border-amber']) row.classList.toggle(c, best);
      rank.textContent = Math.round(place);
      who.lastElementChild.style.width = cover * 100 + '%';
      score.classList.toggle('text-amber', best); score.classList.toggle('text-slate-brand', !best);
      arrow.style.visibility = p > 0.75 ? '' : 'hidden';
    });
    if (p >= 0.92) hintDone = true;
    hint.style.opacity = !hintDone && !still.matches && innerWidth < 768 ? 1 : 0;
    hint.children[0].textContent = `0${stage + 1} / 04`;
    hint.querySelector('i').style.width = p * 100 + '%';
  };

  const onScroll = () => { moveHeader(); moveLadder(); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', moveLadder);
  still.addEventListener('change', moveLadder);
  onScroll();

  // ---------- lineup toggle ----------
  const LINEUP = [ // OBP, slot by feel, slot by data (same order as the rows in index.html)
    [0.677, 2, 1], [0.573, 0, 3], [0.617, 1, 0], [0.610, 4, 2], [0.527, 6, 5],
    [0.533, 5, 4], [0.517, 3, 6], [0.474, 7, 7], [0.480, 8, 8],
  ];
  const TAGS = { 0: 'best bat, hits 2nd', 1: 'top slugger, cleanup' };
  const tabs = [...document.querySelectorAll('[data-mode]')], pill = tabs[0].previousElementSibling;
  const rows = $('lineup-rows'), verdict = rows.nextElementSibling;
  const showLineup = mode => {
    const data = mode === 'data';
    tabs.forEach(t => {
      const on = t.dataset.mode === mode;
      t.setAttribute('aria-selected', on); t.style.color = on ? '#F2F4F5' : '#7C8B96';
    });
    pill.style.transition = still.matches ? 'none' : 'transform 300ms cubic-bezier(.65,0,.35,1)';
    pill.style.transform = data ? 'translateX(100%)' : '';
    LINEUP.forEach(([, feel, best], i) => {
      const row = rows.children[i], [fill, line] = row.children, [slot, who, , slg, move] = line.children;
      const at = data ? best : feel, bad = !data && (at === 2 || at === 3), star = data && i in TAGS;
      row.style.transition = still.matches ? 'none' : `transform 550ms cubic-bezier(.22,1,.36,1) ${i * 30}ms`;
      row.style.transform = `translateY(${at * 44}px)`;
      fill.style.background = data ? 'rgba(224,163,47,.3)' : bad ? 'rgba(178,58,47,.2)' : 'rgba(124,139,150,.2)';
      line.style.borderLeft = '2px solid ' + (bad ? '#B23A2F' : star ? '#E0A32F' : 'transparent');
      line.style.background = bad ? 'rgba(178,58,47,.06)' : star ? 'rgba(224,163,47,.07)' : 'transparent';
      slot.textContent = at + 1;
      who.querySelector('span')?.remove();
      if (star) {
        const tag = document.createElement('span');
        tag.style.cssText = 'font-size:10.5px;color:#B07C14;margin-left:8px'; tag.textContent = TAGS[i];
        who.append(tag);
      }
      slg.style.color = star ? '#B07C14' : '#5D6B76';
      const d = feel - best;
      move.textContent = !data ? '' : d > 0 ? '▲' + d : d < 0 ? '▼' + -d : '—';
      move.style.color = d > 0 ? '#B07C14' : d < 0 ? '#B23A2F' : '#B9C2C8';
    });
    verdict.textContent = data ? '+4.1 runs per season' : '2 spots set by reputation';
    verdict.style.color = data ? '#E0A32F' : '#B23A2F';
  };
  tabs.forEach(t => { t.onclick = () => showLineup(t.dataset.mode); });
  showLineup('feel');

  // ---------- contact form ----------
  const form = $('contact-form'), status = $('contact-status');
  form.onsubmit = async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    const text = `Name: ${f.first_name} ${f.last_name}\nEmail: ${f.email}\nPhone: ${f.phone}\n` +
      `Organization or team: ${f.organization}\nRole: ${f.role}\n\n${f.message}`;
    if (!FORM_URL) {
      location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Audit request')}&body=${encodeURIComponent(text)}`;
      status.textContent = `Your email app should open with your message ready to send. If it doesn't, write to ${CONTACT_EMAIL}.`;
      return;
    }
    const button = form.querySelector('button');
    button.disabled = true; status.textContent = 'Sending...';
    try {
      const reply = await fetch(FORM_URL, { method: 'POST', body: JSON.stringify(f) });
      if (!(await reply.json()).ok) throw new Error('not sent');
      form.reset(); status.textContent = 'Thanks. Your message has been sent. We will be in touch shortly.';
    } catch {
      status.textContent = `That didn't go through. Please email ${CONTACT_EMAIL}.`;
    }
    button.disabled = false;
  };
}
