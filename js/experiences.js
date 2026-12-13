import { $, html, put, ask, page, upcoming, card, params, spotsLeft, plural } from './app.js';

const form = $('#search');
for (const [name, value] of params) if (form.elements[name]) form.elements[name].value = value;

const plain = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// "This weekend" = Friday evening to Sunday night; on a weekend, the current one.
function range(when) {
  const start = new Date(), end = new Date();
  if (when === 'weekend') {
    const d = start.getDay();
    if (d >= 1 && d <= 5) { start.setDate(start.getDate() + 5 - d); start.setHours(17, 0, 0, 0); }
    end.setDate(end.getDate() + (7 - d) % 7);
    end.setHours(23, 59, 59, 0);
  } else if (when) end.setDate(end.getDate() + Number(when));
  else return null;
  return [start, end];
}

page('#results', async () => {
  const all = await ask(upcoming());
  const show = () => {
    const f = Object.fromEntries(new FormData(form));
    const span = range(f.when), words = plain(f.where.trim());
    const list = all.filter(e =>
      (!words || plain([e.cities?.name, e.title, e.summary].join(' ')).includes(words)) &&
      (!f.activity || e.activity === f.activity) &&
      (spotsLeft(e) >= Number(f.party)) &&
      (!span || (new Date(e.starts_at) >= span[0] && new Date(e.starts_at) <= span[1])));
    $('#count').textContent = `${plural(list.length, 'experience')} found`;
    put('#results', list.length ? html`<div class="grid">${list.map(card)}</div>`
      : html`<div class="empty"><h2>No group matches that yet</h2><p>Try another date or place, or tell us what you would like to do.</p>
          <div class="row"><a class="btn" href="experiences.html">Clear the search</a><a class="btn pale" href="host.html">Suggest a group</a></div></div>`);
    const q = new URLSearchParams(Object.entries(f).filter(([k, v]) => v && !(k === 'party' && v === '1')));
    history.replaceState(null, '', q.size ? `?${q}` : location.pathname);
  };
  form.addEventListener('submit', e => { e.preventDefault(); show(); });
  form.addEventListener('change', show);
  show();
});
