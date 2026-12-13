import { $, html, put, db, ask, page, me, requireLogin, avatar, photoUrl, when, plural, isPast, ACTIVITIES, onSubmit, shrinkPhoto, toast, card, upcoming, spotsLeft, explain } from './app.js';

await requireLogin();

const TRIP = 'party_size,experiences(id,title,starts_at,duration_label,price_mad,photo,status,is_sample,host_name,cities(name),meeting_points(details))';
let profile;

const trip = ({ party_size, experiences: e }) => html`<article class="trip"><img src="${photoUrl(e.photo)}" alt="" loading="lazy"><div>
  <p class="meta">${e.cities?.name} · ${e.duration_label} · Hosted by ${e.host_name}</p>
  <h3>${e.title}</h3><p class="spots ${e.status === 'cancelled' ? '' : 'calm'}">${e.status === 'cancelled' ? 'Cancelled · ' : ''}${when(e.starts_at)} · ${plural(party_size, 'spot')}</p>
  ${e.is_sample && html`<p class="small-text muted">Example only, nobody will be there.</p>`}
  ${e.meeting_points && !isPast(e) && e.status !== 'cancelled' && html`<p class="small-text" style="white-space:pre-line"><strong>Meet at:</strong> ${e.meeting_points.details}</p>`}
  <div class="row" style="margin-top:auto"><a class="btn small" href="experience.html?id=${e.id}">${isPast(e) ? 'View' : 'Open group and chat'}</a></div></div></article>`;

function showCard() {
  put('#who', html`${avatar(profile, 96)}<div><h2>${profile.display_name}</h2><p class="muted">${profile.home_base || 'Add where you live'}</p></div>
    <p>${profile.bio || 'Write a few words about yourself, so your group knows who to look for.'}</p>
    ${profile.interests.length > 0 && html`<div class="row" style="gap:8px">${profile.interests.map(i => html`<span class="tag">${ACTIVITIES[i]}</span>`)}</div>`}
    <a class="btn pale small" href="#profile">Edit profile</a>`);
}

page('#trips', async () => {
  let bookings;
  [profile, bookings] = await Promise.all([
    ask(db.from('profiles').select('*').eq('id', me.id).single()),
    ask(db.from('bookings').select(TRIP).eq('user_id', me.id)),
  ]);
  showCard();
  $('#hello').textContent = `Salam, ${profile.display_name}`;

  const trips = bookings.filter(b => b.experiences).sort((a, b) => new Date(a.experiences.starts_at) - new Date(b.experiences.starts_at));
  const ahead = trips.filter(b => !isPast(b.experiences)), past = trips.filter(b => isPast(b.experiences)).reverse();
  $('#summary').textContent = ahead.length ? `You have ${plural(ahead.length, 'group')} coming up.` : 'You have no groups coming up yet.';
  put('#trips', ahead.length ? ahead.map(trip) : html`<div class="empty"><h2>Find your first crew</h2><p>Pick something you'd like to do and join the group.</p><a class="btn" href="experiences.html">See what's open</a></div>`);
  $('#past-panel').hidden = !past.length;
  put('#past', past.map(trip));

  const joined = new Set(trips.map(b => b.experiences.id));
  const ideas = (await ask(upcoming())).filter(e => !joined.has(e.id) && spotsLeft(e))
    .sort((a, b) => profile.interests.includes(b.activity) - profile.interests.includes(a.activity)).slice(0, 3);
  $('#ideas-panel').hidden = !ideas.length;
  put('#ideas', ideas.map(card));

  const form = $('#profile-form');
  put('#interests', Object.entries(ACTIVITIES).map(([k, label]) => html`<label><input type="checkbox" name="interests" value="${k}" ${profile.interests.includes(k) ? 'checked' : ''}>${label}</label>`));
  for (const k of ['display_name', 'home_base', 'bio']) form.elements[k].value = profile[k];
  onSubmit($('#password-form'), async ({ password }, passwordForm) => {
    const { error } = await db.auth.updateUser({ password });
    if (error) throw new Error(explain(error));
    passwordForm.reset();
    toast('Password changed.');
  });
  if (location.hash) $(location.hash)?.scrollIntoView();

  onSubmit(form, async values => {
    const change = {
      display_name: values.display_name.trim(), home_base: values.home_base.trim(), bio: values.bio.trim(),
      interests: new FormData(form).getAll('interests'),
    };
    const file = form.elements.photo.files[0], old = profile.avatar_path;
    if (file) {
      const path = `${me.id}/${crypto.randomUUID()}.jpg`;
      await ask(db.storage.from('avatars').upload(path, await shrinkPhoto(file, 400, true), { contentType: 'image/jpeg' }));
      change.avatar_path = path;
    }
    profile = await ask(db.from('profiles').update(change).eq('id', me.id).select().single());
    if (file && old) await db.storage.from('avatars').remove([old]);
    form.elements.photo.value = '';
    showCard();
    $('#hello').textContent = `Salam, ${profile.display_name}`;
    toast('Profile saved.');
  });
});
