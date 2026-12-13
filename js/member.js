import { html, put, db, ask, page, params, me, requireLogin, avatar, ACTIVITIES, isPast, when } from './app.js';

await requireLogin();
page('#main', async () => {
  const id = params.get('id') || '';
  const p = /^[0-9a-f-]{36}$/i.test(id) ? await ask(db.from('profiles').select('*').eq('id', id).maybeSingle()) : null;
  if (!p) { put('#main', html`<div class="panel empty"><h1>We can't find that member</h1><a class="btn" href="experiences.html">See experiences</a></div>`); return; }
  document.title = `${p.display_name} — Amanar`;
  const going = (await ask(db.from('bookings').select('experiences(id,title,starts_at,status)').eq('user_id', id)))
    .map(b => b.experiences).filter(e => e && e.status === 'published' && !isPast(e)).sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at));
  put('#main', html`<section class="panel" style="max-width:760px;margin-inline:auto"><div class="stack">
    ${avatar(p, 120)}<h1 style="font-size:44px">${p.display_name}</h1>
    <p class="muted">${p.home_base && `${p.home_base} · `}Member since ${new Date(p.created_at).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</p>
    <p class="prose">${p.bio || 'No introduction yet.'}</p>
    ${p.interests.length > 0 && html`<div class="row">${p.interests.map(i => html`<span class="tag">${ACTIVITIES[i]}</span>`)}</div>`}
    ${going.length > 0 && html`<h2 style="font-size:26px;margin-top:16px">Going to</h2>${going.map(e => html`<p><a href="experience.html?id=${e.id}">${e.title}</a> <span class="muted">· ${when(e.starts_at)}</span></p>`)}`}
    ${p.id === me.id && html`<a class="btn pale" href="dashboard.html#profile">Edit my profile</a>`}</div></section>`);
});
