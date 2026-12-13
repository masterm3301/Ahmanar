import { html, put, db, ask, page, params, photoUrl, upcoming, card } from './app.js';

page('#main', async () => {
  const slug = params.get('c') || '';
  const [city, all, others] = await Promise.all([
    ask(db.from('cities').select('*').eq('slug', slug).maybeSingle()),
    ask(upcoming().eq('city_slug', slug)),
    ask(db.from('cities').select('slug,name').order('sort')),
  ]);
  if (!city) {
    put('#main', html`<div class="panel empty"><h1>We don't know that city yet</h1><a class="btn" href="cities.html">See all cities</a></div>`);
    return;
  }
  document.title = `${city.name} — Amanar`;
  const next = others[(others.findIndex(c => c.slug === slug) + 1) % others.length];
  put('#main', html`
    <section class="banner"><img src="${photoUrl(city.photo)}" alt=""><div><span class="tag">${city.kicker}</span><h1>${city.name}</h1><p>${city.tagline}</p></div></section>
    <section class="panel"><div class="two-col">
      <div class="stack">${city.intro.map(p => html`<p class="lead">${p}</p>`)}</div>
      <dl class="facts" style="gap:20px">
        <div><dt class="label">Best time to visit</dt><dd style="font-weight:400">${city.best_time}</dd></div>
        <div><dt class="label">Getting there</dt><dd style="font-weight:400">${city.getting_there}</dd></div>
        <div><dt class="label">Budget feel</dt><dd style="font-weight:400">${city.budget}</dd></div></dl>
    </div></section>
    <section class="panel"><div class="split"><h2>Join a group in ${city.name}</h2><a class="btn pale" href="experiences.html">All experiences</a></div>
      ${all.length ? html`<div class="grid">${all.map(card)}</div>`
        : html`<p class="lead">No group is open here right now. <a href="host.html">Suggest one</a> and we'll see what we can set up.</p>`}</section>
    <section class="panel"><h2 style="margin-bottom:28px">Don't miss</h2>
      <div class="tiles wide">${city.highlights.map(h => html`<div class="tile"><h3>${h.title}</h3><p>${h.text}</p></div>`)}</div></section>
    <p style="padding:32px 0 0;text-align:center"><a class="btn" href="city.html?c=${next.slug}">Next: ${next.name}</a></p>`);
});
