import { $, html, put, db, ask, page, params, me, isAdmin, loginLink, photoUrl, avatar, longDay, time, when, price, plural, spotsLeft, spotsText, isPast, ACTIVITIES, onSubmit, toast, explain } from './app.js';

const id = params.get('id') || '';
const validId = /^[0-9a-f-]{36}$/i.test(id);
let exp, crew = [];

const loadExperience = () => ask(db.from('experiences').select('*,cities(name)').eq('id', id).maybeSingle());
const loadCrew = () => me
  ? ask(db.from('bookings').select('user_id,party_size,joined_at,profiles(id,display_name,avatar_path)').eq('experience_id', id).order('joined_at'))
  : [];

function showBooking(meeting) {
  const left = spotsLeft(exp), mine = crew.find(b => b.user_id === me?.id);
  const open = exp.status === 'published' && !isPast(exp);
  let action;
  if (exp.status === 'cancelled') action = html`<p class="notice warn">This experience was cancelled.</p>`;
  else if (mine) action = html`<p class="notice" style="background:#fff"><strong>You're in!</strong> ${plural(mine.party_size, 'spot')} saved for you.</p>
      ${meeting && html`<div><p class="label">Meeting point</p><p style="white-space:pre-line">${meeting.details}</p></div>`}
      ${open && html`<button class="btn danger" type="button" id="leave">Leave this group</button>`}`;
  else if (!open) action = html`<p class="notice warn">This experience has already happened.</p>`;
  else if (!left) action = html`<p class="notice warn">This group is full. If someone leaves, the spot opens up here.</p>`;
  else if (!me) action = html`<a class="btn sun" href="${loginLink('signup')}">Sign up to join</a><p class="small-text">Already a member? <a href="${loginLink()}">Log in</a></p>`;
  else action = html`<form class="stack" id="join" style="align-items:stretch;gap:12px">
      <label class="field">How many of you?<select name="party">${Array.from({ length: Math.min(5, left) }, (_, i) =>
        html`<option value="${i + 1}">${i ? `${i + 1} people` : 'Just me'}</option>`)}</select></label>
      <button class="btn sun" type="submit">Join this group</button><p class="form-note" role="alert"></p></form>`;

  put('#book', html`
    <p class="price">${price(exp)}${exp.price_mad > 0 && ' per person'}</p>
    <dl><div><dt>Date</dt><dd>${longDay(exp.starts_at)}</dd></div><div><dt>Starts</dt><dd>${time(exp.starts_at)}</dd></div>
      <div><dt>Lasts</dt><dd>${exp.duration_label}</dd></div><div><dt>Group</dt><dd>${exp.spots_taken} of ${exp.group_size} joined</dd></div></dl>
    ${open && html`<p class="spots ${left > 5 ? 'calm' : ''}">${spotsText(exp)}</p>`}
    ${exp.is_sample && html`<p class="notice warn small-text"><strong>This is an example.</strong> You can try joining, but nobody will be at the meeting point.</p>`}
    ${action}
    <p class="small-text muted">${exp.price_mad > 0 && 'No online payment: pay your host on the day. '}You can leave the group any time before it starts.</p>`);

  if ($('#join')) onSubmit($('#join'), async ({ party }) => {
    await ask(db.rpc('join_experience', { p_experience: id, p_party: Number(party) }));
    await refresh();
    toast(exp.is_sample ? 'Joined. Remember, this one is only an example.' : "You're in! See the meeting point on this page.");
  });
  $('#leave')?.addEventListener('click', async event => {
    if (!confirm('Leave this group? Your spot will open up for someone else.')) return;
    event.target.disabled = true;
    try { await ask(db.rpc('leave_experience', { p_experience: id })); await refresh(); toast('You left the group.'); }
    catch (e) { toast(explain(e), true); event.target.disabled = false; }
  });
}

function showCrew() {
  if (!me) return put('#crew', html`<p class="lead">${exp.spots_taken ? `${plural(exp.spots_taken, 'spot')} taken so far. ` : 'Be the first to join. '}<a href="${loginLink()}">Log in</a> to see who's going and chat with them.</p>`);
  put('#crew', crew.length ? html`<div class="people">${crew.map(b => html`<a class="person" href="member.html?id=${b.user_id}">${avatar(b.profiles, 36)}${b.profiles?.display_name}${b.party_size > 1 && ` +${b.party_size - 1}`}</a>`)}</div>`
    : html`<p class="lead">${isPast(exp) ? 'Only people who were there can see the group.' : 'Nobody yet. Be the first to join!'}</p>`);
}

async function refresh() {
  [exp, crew] = await Promise.all([loadExperience(), loadCrew()]);
  const joined = crew.some(b => b.user_id === me?.id);
  const meeting = joined ? await ask(db.from('meeting_points').select('details').eq('experience_id', id).maybeSingle()) : null;
  showBooking(meeting);
  showCrew();
}

// ------------------------------------------------------------------ chat
const MSG = 'id,user_id,body,created_at,profiles(id,display_name,avatar_path)';
async function startChat() {
  if (!me) return;
  const closed = exp.status !== 'published';
  put('#chat', html`<h2>Group chat</h2><p class="muted" style="margin-bottom:16px">Every Amanar member can read this, so don't share phone numbers or addresses.</p>
    <div class="chat"><div class="chat-log" id="log" tabindex="0" role="log" aria-label="Messages"></div>
    ${!closed && html`<form id="send"><input name="body" maxlength="1000" required autocomplete="off" aria-label="Your message" placeholder="Ask a question or say salam…"><button class="btn" type="submit">Send</button></form><p class="form-note" role="alert"></p>`}</div>`);
  const log = $('#log'), seen = new Map();
  const draw = () => {
    const list = [...seen.values()].sort((a, b) => a.id - b.id);
    const atEnd = log.scrollHeight - log.scrollTop - log.clientHeight < 60;
    put(log, list.length ? list.map(m => html`<div class="msg ${m.user_id === me.id ? 'mine' : ''}">${avatar(m.profiles, 34)}<div>
      <small><strong>${m.profiles?.display_name}</strong> · ${when(m.created_at)}${(m.user_id === me.id || isAdmin) && html`<button class="link" type="button" data-delete="${m.id}">Delete</button>`}</small>
      <p>${m.body}</p></div></div>`) : html`<p class="muted">No messages yet. Say salam!</p>`);
    if (atEnd) log.scrollTop = log.scrollHeight;
  };
  // The newest 200, oldest first.
  const load = async () => {
    const list = await ask(db.from('messages').select(MSG).eq('experience_id', id).order('id', { ascending: false }).limit(200));
    seen.clear();
    list.forEach(m => seen.set(m.id, m));
    draw();
  };
  await load();
  log.scrollTop = log.scrollHeight;

  log.addEventListener('click', async e => {
    const target = e.target.dataset.delete;
    if (!target || !confirm('Delete this message?')) return;
    try { await ask(db.from('messages').delete().eq('id', target)); await load(); } catch (err) { toast(explain(err), true); }
  });
  if (!closed) {
    const form = $('#send'), note = $('#chat .form-note');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const body = form.elements.body.value.trim(), button = $('button', form);
      if (!body) return;
      button.disabled = true; note.textContent = '';
      try {
        await ask(db.from('messages').insert({ experience_id: id, body }));
        form.reset();
        await load();
        log.scrollTop = log.scrollHeight;
      } catch (err) { note.textContent = explain(err); note.classList.add('bad'); }
      button.disabled = false;
    });
  }
  db.channel(`chat-${id}`)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `experience_id=eq.${id}` }, () => load().catch(console.error))
    .subscribe();
}

page('#main', async () => {
  exp = validId ? await loadExperience() : null;
  if (!exp) {
    put('#main', html`<div class="panel empty"><h1>We can't find that experience</h1><p>It may have been removed.</p><a class="btn" href="experiences.html">See what's open</a></div>`);
    return;
  }
  document.title = `${exp.title} — Amanar`;
  put('#main', html`
    <section class="banner"><img src="${photoUrl(exp.photo)}" alt=""><div><span class="tag">${ACTIVITIES[exp.activity]}${exp.is_sample && ' · Example'}</span><h1>${exp.title}</h1>
      <p>${exp.cities?.name} · ${exp.duration_label} · Group of ${exp.group_size}</p></div></section>
    <div class="panel tight detail"><div>
      <section><p class="lead" style="margin-bottom:20px">${exp.summary}</p><p class="prose">${exp.description}</p></section>
      ${exp.included.length > 0 && html`<section><h2>What's included</h2><ul class="ticks">${exp.included.map(i => html`<li>${i}</li>`)}</ul></section>`}
      <section><h2>Your host</h2><div class="row" style="flex-wrap:nowrap;align-items:flex-start">${avatar({ display_name: exp.host_name }, 56)}<div><h3>${exp.host_name}</h3><p class="prose" style="font-size:16px">${exp.host_bio}</p></div></div></section>
      <section><h2>Who's going</h2><div id="crew"></div></section>
      <section id="chat"></section>
    </div><aside class="book" id="book" aria-label="Join"></aside></div>`);
  await refresh();
  await startChat();
});
