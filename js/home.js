import { $, html, put, db, ask, page, upcoming, card, photoUrl, spotsLeft, spotsText, when, price, arrow, GROUPS, enquiryForm } from './app.js';

let timer;
function countdown(until) {
  const end = new Date(until);
  const tick = () => {
    let s = Math.max(0, Math.floor((end - Date.now()) / 1000));
    const values = [86400, 3600, 60, 1].map(unit => { const n = Math.floor(s / unit); s %= unit; return n; });
    values.forEach((n, i) => { $(`#t${i}`).textContent = String(n).padStart(2, '0'); });
    if (end <= Date.now()) { clearInterval(timer); $('#countdown').hidden = true; }
  };
  timer = setInterval(tick, 1000);
  tick();
}

function showWeek(e) {
  const picked = e.featured_until && new Date(e.featured_until) > new Date();
  put('#week', html`<div class="week">
    <div class="week-photo"><img src="${photoUrl(e.photo)}" alt=""><span class="badge">${picked ? 'Experience of the week' : 'Next up'}</span></div>
    <div class="week-copy">
      <p class="meta">${e.cities?.name} · ${e.duration_label} · Group of ${e.group_size} · ${when(e.starts_at)}</p>
      <h2>${e.title}</h2><p>${e.summary}</p>
      ${picked && html`<div id="countdown" class="stack" style="gap:10px;align-items:stretch">
        <p class="label">Ends in · New pick every Sunday at 20:00</p>
        <div class="timer" role="timer" aria-live="off">
          ${['days', 'hours', 'minutes', 'seconds'].map((u, i) => html`<div><b id="t${i}">00</b>${u}</div>`)}</div></div>`}
      <div class="foot"><div><p class="price">${price(e)}</p><p class="spots">${spotsText(e)}${e.is_sample && ' · Example'}</p></div>
        <a class="btn sun" href="experience.html?id=${e.id}">Join this week's crew${arrow}</a></div>
    </div></div>`);
  if (picked) countdown(e.featured_until);
}

enquiryForm($('#app-form'), 'app', 'Thank you! We will write to you when the app is ready.');

page('#exp-grid', async () => {
  const [all, cities] = await Promise.all([
    ask(upcoming()),
    ask(db.from('cities').select('slug,name,photo').order('sort').limit(4)),
  ]);
  put('#city-cards', cities.map(c => html`<a class="polaroid" href="city.html?c=${c.slug}"><img src="${photoUrl(c.photo)}" alt="" loading="lazy"><p>${c.name}</p></a>`));
  if (!all.length) {
    put('#exp-grid', html`<div class="empty"><h2>New experiences are on the way</h2><p>Nothing is open right now. Check back soon.</p></div>`);
    $('#filters').hidden = true;
    return;
  }
  const week = all.find(e => e.featured_until && new Date(e.featured_until) > new Date()) || all.find(spotsLeft) || all[0];
  showWeek(week);

  const show = key => {
    const wanted = GROUPS[key][1];
    const list = all.filter(e => e !== week && (!wanted || wanted.includes(e.activity))).slice(0, 8);
    put('#exp-grid', list.length ? list.map(card) : html`<p class="muted">Nothing here right now. <a href="experiences.html">See every experience</a></p>`);
    put('#filters', Object.entries(GROUPS).map(([k, [label]]) => html`<button type="button" data-key="${k}" aria-pressed="${String(k === key)}">${label}</button>`));
  };
  $('#filters').addEventListener('click', e => {
    const key = e.target.dataset.key;
    if (key) { show(key); $(`#filters [data-key=${key}]`).focus(); }
  });
  show('all');
});
