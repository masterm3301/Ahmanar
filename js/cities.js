import { html, put, db, ask, page, photoUrl } from './app.js';

page('#cities', async () => {
  const cities = await ask(db.from('cities').select('slug,name,kicker,tagline,photo').order('sort'));
  put('#cities', cities.map(c => html`<article class="card"><div class="card-photo"><img src="${photoUrl(c.photo)}" alt="" loading="lazy"></div>
    <div class="card-body"><p class="meta">${c.kicker}</p><h3><a href="city.html?c=${c.slug}">${c.name}</a></h3><p class="small-text">${c.tagline}</p></div></article>`));
});
