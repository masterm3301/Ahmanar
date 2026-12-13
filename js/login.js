import { $, $$, html, put, db, me, params, safeNext, onSubmit, explain } from './app.js';

const next = safeNext(params.get('next'));
const must = ({ data, error }) => { if (error) throw new Error(explain(error)); return data; };

function show(mode) {
  $$('[data-mode]').forEach(el => { el.hidden = el.dataset.mode !== mode; });
  document.title = `${$(`[data-mode=${mode}] h1`).textContent} — Amanar`;
}
document.addEventListener('click', e => {
  const go = e.target.closest('[data-go]');
  if (go) show(go.dataset.go);
});

onSubmit($('#login'), async ({ email, password }) => {
  must(await db.auth.signInWithPassword({ email: email.trim(), password }));
  location.href = next;
});
onSubmit($('#signup'), async ({ display_name, email, password }) => {
  const data = must(await db.auth.signUp({ email: email.trim(), password, options: { data: { display_name: display_name.trim() } } }));
  // No session means "Confirm email" is still on in Supabase (SETUP.md, step 2).
  if (!data.session) {
    put($('#auth'), html`<div class="empty"><h1 style="font-size:36px">Sign-up isn't open yet</h1><p>We're still setting things up. Please try again later.</p></div>`);
    console.error('Turn off "Confirm email" in Supabase: see SETUP.md, step 2.');
    return;
  }
  location.href = next;
});

if (me) location.replace(next);
else show(params.get('mode') === 'signup' ? 'signup' : 'login');
