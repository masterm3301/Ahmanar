// Shared by every page: Supabase client, safe HTML, dates, header/footer, cards.
import { SUPABASE_URL, SUPABASE_KEY, SOCIAL } from './config.js';

export const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const params = new URLSearchParams(location.search);

// ---------------------------------------------------------------- safe HTML
// html`...` escapes every inserted value. Members write names, bios and chat
// messages, so never build markup from them any other way.
class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }
const escapeText = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const render = v => v == null || v === false || v === true ? ''
  : v instanceof Safe ? v.s
  : Array.isArray(v) ? v.map(render).join('') : escapeText(v);
export const html = (parts, ...values) =>
  new Safe(parts.reduce((out, p, i) => out + render(values[i - 1]) + p));
export function put(target, content) {
  const el = typeof target === 'string' ? $(target) : target;
  el.innerHTML = render(content);
  return el;
}

// ---------------------------------------------------------------- labels
export const ACTIVITIES = {
  hiking: 'Hiking', surf: 'Surf', food: 'Food & cooking',
  desert: 'Desert', culture: 'Culture', nightlife: 'Nightlife',
};
export const GROUPS = {
  all: ['All', null],
  outdoors: ['Outdoors', ['hiking', 'surf', 'desert']],
  food: ['Food', ['food']],
  culture: ['Culture', ['culture']],
  nightlife: ['Nightlife', ['nightlife']],
};
export const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
export const spotsLeft = e => e.group_size - e.spots_taken;
export const isPast = e => new Date(e.starts_at) <= new Date();
export const price = e => e.price_mad === 0
  ? html`<strong>Free</strong>`
  : html`from <strong>${e.price_mad.toLocaleString('en-US')}</strong> MAD`;

// ---------------------------------------------------------------- dates
// Experiences happen in Morocco, so times are always shown in Morocco time.
const TZ = 'Africa/Casablanca';
const part = (date, options) => new Intl.DateTimeFormat('en-GB', { timeZone: TZ, ...options }).format(new Date(date));
const year = d => part(d, { year: 'numeric' }) === part(Date.now(), { year: 'numeric' }) ? {} : { year: 'numeric' };
export const day = d => part(d, { weekday: 'short', day: 'numeric', month: 'short', ...year(d) }).replace(',', '');
export const longDay = d => part(d, { weekday: 'long', day: 'numeric', month: 'long', ...year(d) }).replace(',', '');
export const time = d => part(d, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
export const when = d => `${day(d)}, ${time(d)}`;

// Morocco clock time <-> "YYYY-MM-DDTHH:MM", for the admin date field.
export function toMoroccoInput(d) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date(d)).map(x => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}
export function fromMoroccoInput(local) {
  const wanted = Date.parse(local + 'Z');
  let guess = wanted;
  for (let i = 0; i < 2; i++) guess += wanted - Date.parse(toMoroccoInput(guess) + 'Z');
  return new Date(guess).toISOString();
}

// ---------------------------------------------------------------- photos
export function photoUrl(path) {
  if (/^images\/[\w.-]+$/.test(path)) return path;
  if (path?.startsWith(SUPABASE_URL + '/storage/')) return path;
  return 'images/imlil.jpg';
}
export const avatarUrl = p => p?.avatar_path
  ? db.storage.from('avatars').getPublicUrl(p.avatar_path).data.publicUrl : null;
export function avatar(p, size = 44) {
  const url = avatarUrl(p);
  const style = `width:${size}px;height:${size}px;font-size:${Math.round(size * 0.4)}px`;
  return url ? html`<img class="avatar" style="${style}" src="${url}" alt="">`
    : html`<span class="avatar" style="${style}" aria-hidden="true">${[...(p?.display_name || '?')][0].toUpperCase()}</span>`;
}
// Shrinks to a JPEG in the browser. Also drops hidden data such as GPS position.
export async function shrinkPhoto(file, max, square = false) {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error('That file could not be read as a photo. Try a JPG or PNG.');
  });
  let { width: w, height: h } = bitmap, sx = 0, sy = 0;
  if (square) { const s = Math.min(w, h); sx = (w - s) / 2; sy = (h - s) / 2; w = h = s; }
  const scale = Math.min(1, max / Math.max(w, h));
  const canvas = Object.assign(document.createElement('canvas'),
    { width: Math.round(w * scale), height: Math.round(h * scale) });
  canvas.getContext('2d').drawImage(bitmap, sx, sy, w, h, 0, 0, canvas.width, canvas.height);
  return new Promise(done => canvas.toBlob(done, 'image/jpeg', 0.85));
}

// ---------------------------------------------------------------- session
export const session = (await db.auth.getSession()).data.session;
export const me = session?.user ?? null;
export const isAdmin = me ? (await db.rpc('is_admin')).data === true : false;

// Only ever send people to a page of this site.
export const safeNext = (n, fallback = 'dashboard.html') =>
  /^[a-z]+\.html(\?[\w=&%-]*)?(#[\w-]*)?$/.test(n || '') ? n : fallback;
export const loginLink = (mode = 'login') => {
  const here = (location.pathname.split('/').pop() || 'index.html') + location.search;
  return `login.html?mode=${mode}&next=${encodeURIComponent(safeNext(here))}`;
};
export function requireLogin() {
  if (!me) { location.replace(loginLink()); return new Promise(() => {}); }
}

// ---------------------------------------------------------------- feedback
export function toast(text, bad = false) {
  $('.toast')?.remove();
  const el = Object.assign(document.createElement('div'), { className: 'toast' + (bad ? ' bad' : ''), textContent: text });
  el.setAttribute('role', bad ? 'alert' : 'status');
  document.body.append(el);
  setTimeout(() => el.remove(), 6000);
}
export function explain(error) {
  const m = error?.message || String(error);
  if (/schema cache|does not exist/.test(m)) return 'The database is not set up yet. Follow SETUP.md to run the two SQL files.';
  if (/fetch|network/i.test(m)) return 'We could not reach the server. Check your connection and try again.';
  if (/spots_within_group/.test(m)) return 'The group size cannot be smaller than the number of people who already joined.';
  if (/Invalid login credentials/.test(m)) return 'That email and password do not match.';
  if (/already registered/i.test(m)) return 'That email already has an account. Log in instead.';
  if (/rate limit/i.test(m)) return 'Too many tries just now. Please wait a moment and try again.';
  return m;
}
// Runs a query and returns its data, or throws a readable error.
export async function ask(query) {
  const { data, error } = await query;
  if (error) throw new Error(explain(error));
  return data;
}
// Handles a form: blocks double clicks and shows errors next to the button.
export function onSubmit(form, handler) {
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const button = event.submitter || $('button[type=submit]', form);
    const note = $('.form-note', form);
    if (note) { note.textContent = ''; note.classList.remove('bad'); }
    button.disabled = true;
    try { await handler(Object.fromEntries(new FormData(form)), form); }
    catch (e) {
      if (note) { note.textContent = explain(e); note.classList.add('bad'); } else toast(explain(e), true);
    } finally { button.disabled = false; }
  });
}
// Wraps a page's main work so a failure is shown instead of a blank page.
export async function page(target, work) {
  try { await work(); }
  catch (e) {
    console.error(e);
    put(target, html`<div class="empty"><h2>Something went wrong</h2><p>${explain(e)}</p>
      <p><a class="btn" href="">Try again</a></p></div>`);
  }
}
// Contact, host and app forms all go to the same admin inbox.
export function enquiryForm(form, kind, thanks) {
  onSubmit(form, async ({ name = '', email, city = '', message = '', website }) => {
    if (!website) await ask(db.from('enquiries').insert({ kind, name, email: email.trim(), city, message }));
    put(form, html`<p class="done" role="status">${thanks}</p>`);
  });
}

// ---------------------------------------------------------------- shared markup
export const arrow = html`<span class="arrow"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></span>`;
export const logo = (peak, sun, size) => html`<svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true"><path d="M9 55L32 11L55 55" fill="none" stroke="${peak}" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"></path><circle cx="32" cy="41" r="7" fill="${sun}"></circle></svg>`;

export const CARD_FIELDS = 'id,title,summary,city_slug,activity,starts_at,duration_label,group_size,spots_taken,price_mad,badge,photo,status,is_sample,featured_until,cities(name)';
export const upcoming = () => db.from('experiences').select(CARD_FIELDS)
  .eq('status', 'published').gt('starts_at', new Date().toISOString()).order('starts_at').limit(200);

export function spotsText(e) {
  const n = spotsLeft(e);
  return n === 0 ? 'Full' : `${plural(n, 'spot')} left`;
}
export function card(e) {
  const badge = e.status === 'cancelled' ? 'Cancelled' : e.is_sample ? 'Example' : e.badge;
  return html`<article class="card">
    <div class="card-photo"><img src="${photoUrl(e.photo)}" alt="" loading="lazy">
      ${badge && html`<span class="badge ${/free/i.test(badge) ? 'sun' : ''}">${badge}</span>`}</div>
    <div class="card-body">
      <p class="meta">${e.cities?.name} · ${e.duration_label} · Group of ${e.group_size}</p>
      <h3><a href="experience.html?id=${e.id}">${e.title}</a></h3>
      <p class="spots ${spotsLeft(e) > 5 ? 'calm' : ''}">${isPast(e) ? '' : spotsText(e) + ' · '}${when(e.starts_at)}</p>
      <div class="card-foot"><p class="price">${price(e)}</p>
        <span class="btn small" aria-hidden="true">${isPast(e) ? 'View' : spotsLeft(e) ? 'Join' : 'See group'}</span></div>
    </div></article>`;
}

function header() {
  const el = $('#site-header');
  if (!el) return;
  const here = location.pathname.split('/').pop() || 'index.html';
  const link = (href, text) => html`<a href="${href}" ${href === here ? html`aria-current="page"` : ''}>${text}</a>`;
  put(el, html`<a class="skip" href="#main">Skip to content</a>
    <nav class="nav" aria-label="Main">
      <a class="brand" href="index.html">${logo('#0E2A47', '#FFC23C', 40)}amanar</a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="menu" aria-label="Menu"><span></span><span></span></button>
      <div class="menu" id="menu">
        ${link('experiences.html', 'Experiences')}${link('cities.html', 'Cities')}
        ${link('community.html', 'Community')}${link('host.html', 'Host')}
        ${isAdmin && link('admin.html', 'Admin')}
        ${me ? html`${link('dashboard.html', 'My trips')}<button type="button" class="link" id="logout">Log out</button>`
             : html`<a href="${loginLink()}">Log in</a><a class="btn sun" href="${loginLink('signup')}">Sign up${arrow}</a>`}
      </div></nav>`);
  const toggle = $('.menu-toggle', el);
  toggle.addEventListener('click', () =>
    toggle.setAttribute('aria-expanded', String($('.nav', el).classList.toggle('open'))));
  $('#logout', el)?.addEventListener('click', async () => {
    await db.auth.signOut();
    location.href = 'index.html';
  });
}
const icon = inner => html`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
const ICONS = {
  Instagram: icon(html`<rect x="3" y="3" width="18" height="18" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><path d="M17 7h.01"></path>`),
  TikTok: icon(html`<path d="M21 7.917v4.034a9.948 9.948 0 0 1-5-1.951v4.500a6.500 6.500 0 1 1-8-6.326v4.326a2.500 2.500 0 1 0 4 2V3h4.083A6.005 6.005 0 0 0 21 7.917z"></path>`),
  WhatsApp: icon(html`<path d="M3 21l1.650-3.800a9 9 0 1 1 3.400 2.900L3 21"></path><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"></path>`),
};
function footer() {
  const el = $('#site-footer');
  if (!el) return;
  put(el, html`<div class="foot-top">
      <div><a class="brand" href="index.html">${logo('#FFFFFF', '#FFC23C', 36)}amanar</a><p>Your guide to Morocco — together.</p></div>
      <div class="foot-cols">
        <div><p class="label">Explore</p><a href="experiences.html">Experiences</a><a href="cities.html">Cities</a><a href="host.html">Become a host</a></div>
        <div><p class="label">Company</p><a href="about.html">About</a><a href="community.html">Community</a><a href="contact.html">Contact</a><a href="credits.html">Photo credits</a></div>
        <div><p class="label">Follow</p><div class="social">${Object.entries(SOCIAL).map(([name, url]) => /^https:/.test(url)
          ? html`<a href="${url}" rel="noopener" aria-label="${name}">${ICONS[name]}</a>` : html`<span title="${name}">${ICONS[name]}</span>`)}</div></div>
      </div></div>
    <p class="foot-end"><span>© ${new Date().getFullYear()} Amanar · Made in Morocco</span><span><a href="terms.html">Terms</a> · <a href="privacy.html">Privacy</a></span></p>`);
}
header();
footer();
