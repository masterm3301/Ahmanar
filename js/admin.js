import { $, html, put, db, ask, page, isAdmin, requireLogin, photoUrl, when, plural, isPast, ACTIVITIES, toMoroccoInput, fromMoroccoInput, onSubmit, shrinkPhoto, toast, explain, avatar } from './app.js';

await requireLogin();
const dialog = $('#editor'), form = $('#experience-form');
let list = [], cities = [], editing = null;

const act = (button, work) => {
  button.disabled = true;
  return work().catch(e => toast(explain(e), true)).finally(() => { button.disabled = false; });
};

// -------------------------------------------------------------- experiences
const state = e => e.status === 'published' ? (isPast(e) ? 'Finished' : 'Live') : e.status === 'draft' ? 'Draft' : 'Cancelled';
const isPick = e => e.featured_until && new Date(e.featured_until) > new Date();

async function loadList() {
  list = await ask(db.from('experiences').select('*,cities(name),meeting_points(details)').order('starts_at'));
  const ahead = list.filter(e => !isPast(e)), past = list.filter(isPast).reverse();
  const samples = list.filter(e => e.is_sample).length;
  put('#samples', samples > 0 && html`<div class="notice row" style="justify-content:space-between;margin-bottom:20px"><span>${plural(samples, 'example')} on the site. Delete them once you have real experiences.</span><button class="btn danger small" type="button" data-do="samples">Delete all examples</button></div>`);
  const row = e => html`<div class="item" data-id="${e.id}"><div class="item-head"><div>
      <p class="row" style="gap:8px;margin-bottom:6px"><span class="badge inline">${state(e)}</span>${e.is_sample && html`<span class="badge inline">Example</span>`}${isPick(e) && html`<span class="badge inline sun">Experience of the week</span>`}</p>
      <h3>${e.title}</h3><p class="small-text muted">${e.cities?.name} · ${when(e.starts_at)} · ${e.price_mad} MAD · ${e.spots_taken} of ${e.group_size} joined</p></div>
    <div class="row" style="gap:8px"><button class="btn small" type="button" data-do="edit">Edit</button>
      <button class="btn pale small" type="button" data-do="people">People</button>
      <button class="btn pale small" type="button" data-do="copy">Copy</button>
      ${e.status === 'published' && !isPast(e) && !isPick(e) && html`<button class="btn pale small" type="button" data-do="pick">Make pick of the week</button>`}
      <button class="btn danger small" type="button" data-do="delete">Delete</button></div></div><div class="extra" hidden></div></div>`;
  put('#list', list.length ? html`${ahead.map(row)}${past.length > 0 && html`<h3 style="margin:32px 0 16px">Past</h3>${past.map(row)}`}`
    : html`<div class="empty"><h2>No experiences yet</h2><p>Post the first one and it shows up on the homepage.</p></div>`);
}

function openEditor(e, copy = false) {
  editing = copy ? null : e;
  form.reset();
  $('.form-note', form).textContent = '';
  $('#editor-title').textContent = editing ? 'Edit experience' : 'New experience';
  put(form.elements.city_slug, cities.map(c => html`<option value="${c.slug}">${c.name}</option>`));
  const v = e || { activity: 'hiking', group_size: 8, price_mad: 0, status: 'published', included: [], photo: '' };
  for (const k of ['title', 'summary', 'description', 'city_slug', 'activity', 'duration_label', 'group_size', 'price_mad', 'badge', 'host_name', 'host_bio', 'status'])
    if (v[k] != null) form.elements[k].value = v[k];
  form.elements.included.value = v.included.join('\n');
  form.elements.starts_at.value = e && !copy ? toMoroccoInput(e.starts_at) : '';
  form.elements.meeting.value = v.meeting_points?.details || '';
  form.elements.is_sample.checked = !!v.is_sample && !copy;
  form.dataset.photo = v.photo;
  put('#photo-now', v.photo && html`<img src="${photoUrl(v.photo)}" alt="Current photo" style="height:90px;border-radius:12px">`);
  dialog.showModal();
}

onSubmit(form, async v => {
  const row = {
    title: v.title.trim(), summary: v.summary.trim(), description: v.description.trim(),
    city_slug: v.city_slug, activity: v.activity, starts_at: fromMoroccoInput(v.starts_at),
    duration_label: v.duration_label.trim(), group_size: Number(v.group_size), price_mad: Number(v.price_mad),
    badge: v.badge.trim(), host_name: v.host_name.trim(), host_bio: v.host_bio.trim(), status: v.status,
    included: v.included.split('\n').map(s => s.trim()).filter(Boolean),
    is_sample: form.elements.is_sample.checked, photo: form.dataset.photo,
  };
  const file = form.elements.photo.files[0];
  if (file) {
    const path = `${crypto.randomUUID()}.jpg`, bucket = db.storage.from('experience-photos');
    await ask(bucket.upload(path, await shrinkPhoto(file, 1600), { contentType: 'image/jpeg' }));
    row.photo = form.dataset.photo = bucket.getPublicUrl(path).data.publicUrl;
  }
  if (!row.photo && row.status === 'published') throw new Error('Add a photo before publishing, or save it as a draft.');
  const saved = await ask(editing
    ? db.from('experiences').update(row).eq('id', editing.id).select('id').single()
    : db.from('experiences').insert(row).select('id').single());
  editing = saved; // if the next step fails, saving again updates instead of adding a second one
  const details = v.meeting.trim();
  await ask(details
    ? db.from('meeting_points').upsert({ experience_id: saved.id, details })
    : db.from('meeting_points').delete().eq('experience_id', saved.id));
  dialog.close();
  toast('Saved.');
  await loadList();
});
$('#cancel-edit').addEventListener('click', () => dialog.close());
$('#new').addEventListener('click', () => openEditor(null));

async function showPeople(item, id) {
  const box = $('.extra', item);
  const people = await ask(db.from('bookings').select('user_id,party_size,joined_at,profiles(id,display_name,avatar_path,home_base)').eq('experience_id', id).order('joined_at'));
  put(box, people.length ? people.map(b => html`<div class="row" style="justify-content:space-between;padding:6px 0"><a class="person" href="member.html?id=${b.user_id}">${avatar(b.profiles, 36)}${b.profiles?.display_name} · ${plural(b.party_size, 'spot')}</a>
    <button class="btn danger small" type="button" data-do="remove" data-user="${b.user_id}">Remove</button></div>`) : html`<p class="muted">Nobody has joined yet.</p>`);
  box.hidden = false;
}

$('#experiences').addEventListener('click', event => {
  const button = event.target.closest('[data-do]');
  if (!button) return;
  const item = button.closest('.item'), e = list.find(x => x.id === item?.dataset.id);
  const warning = e?.spots_taken ? ` ${plural(e.spots_taken, 'spot')} already taken. To let them see what happened, edit it and set the status to Cancelled instead.` : '';
  ({
    edit: () => openEditor(e),
    copy: () => openEditor(e, true),
    people: () => $('.extra', item).hidden ? act(button, () => showPeople(item, e.id)) : ($('.extra', item).hidden = true),
    remove: () => confirm('Remove this person from the group?') && act(button, async () => {
      await ask(db.from('bookings').delete().eq('experience_id', e.id).eq('user_id', button.dataset.user));
      await loadList(); toast('Removed from the group.');
    }),
    pick: () => act(button, async () => { await ask(db.rpc('set_weekly_pick', { p_experience: e.id })); await loadList(); toast('This is now the experience of the week.'); }),
    delete: () => confirm(`Delete “${e.title}” for good?${warning}`) && act(button, async () => { await ask(db.from('experiences').delete().eq('id', e.id)); await loadList(); toast('Deleted.'); }),
    samples: () => confirm('Delete every experience marked as an example?') && act(button, async () => { await ask(db.from('experiences').delete().eq('is_sample', true)); await loadList(); toast('Examples deleted.'); }),
  })[button.dataset.do]();
});

// -------------------------------------------------------------- inbox
const KINDS = { contact: 'Message', host: 'Wants to host', app: 'App waiting list' };
async function loadInbox() {
  const inbox = await ask(db.from('enquiries').select('*').order('handled').order('id', { ascending: false }).limit(300));
  const open = inbox.filter(q => !q.handled).length;
  $('#tab-inbox').textContent = open ? `Inbox (${open})` : 'Inbox';
  put('#inbox-list', inbox.length ? inbox.map(q => html`<div class="item" data-id="${q.id}" style="${q.handled ? 'opacity:.65' : ''}"><div class="item-head"><div>
    <p class="row" style="gap:8px;margin-bottom:6px"><span class="badge inline">${KINDS[q.kind]}</span><span class="small-text muted">${when(q.created_at)}</span></p>
    <h3>${q.name || q.email}${q.city && ` · ${q.city}`}</h3><p class="small-text"><a href="mailto:${encodeURIComponent(q.email)}">${q.email}</a></p>${q.message && html`<p class="prose" style="font-size:15px;margin-top:8px">${q.message}</p>`}</div>
    <div class="row"><button class="btn pale small" type="button" data-do="toggle">${q.handled ? 'Reopen' : 'Mark as done'}</button><button class="btn danger small" type="button" data-do="delete">Delete</button></div></div></div>`)
    : html`<p class="muted">No messages yet.</p>`);
  $('#inbox-list').onclick = event => {
    const button = event.target.closest('[data-do]');
    if (!button) return;
    const q = inbox.find(x => String(x.id) === button.closest('.item').dataset.id);
    if (button.dataset.do === 'delete' && !confirm('Delete this message?')) return;
    act(button, async () => {
      await ask(button.dataset.do === 'delete' ? db.from('enquiries').delete().eq('id', q.id) : db.from('enquiries').update({ handled: !q.handled }).eq('id', q.id));
      await loadInbox();
    });
  };
}

$('#tabs').addEventListener('click', e => {
  if (!e.target.dataset.tab) return;
  for (const b of $('#tabs').children) {
    b.setAttribute('aria-pressed', String(b === e.target));
    $(`#${b.dataset.tab}`).hidden = b !== e.target;
  }
});

page('#admin', async () => {
  if (!isAdmin) {
    $('#admin').hidden = false;
    put('#admin', html`<div class="panel empty"><h1>Admins only</h1><p>Your account can't post experiences. SETUP.md explains how to make an account an admin.</p><a class="btn" href="dashboard.html">Back to my trips</a></div>`);
    return;
  }
  put(form.elements.activity, Object.entries(ACTIVITIES).map(([k, label]) => html`<option value="${k}">${label}</option>`));
  cities = await ask(db.from('cities').select('slug,name').order('sort'));
  await Promise.all([loadList(), loadInbox()]);
  $('#admin').hidden = false;
});
