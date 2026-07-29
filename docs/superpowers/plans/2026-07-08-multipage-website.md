# Ahmanar Multi-Page Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expand the single-page Ahmanar site into a 10-page static website (Home, About, Community, Contact, Destinations index + 6 destination detail pages) sharing one CSS file and one JS file.

**Architecture:** Plain HTML pages, no build step. All styling lives in `css/styles.css` (extracted from the existing `index1.html` plus new component styles); behavior (mobile menu, scroll-reveal) lives in `js/main.js`. Nav/footer markup is duplicated per page with relative paths adjusted for the `destinations/` subfolder.

**Tech Stack:** HTML5, CSS3, vanilla JS. Verification via headless Chrome screenshots and a Python link checker.

**Spec:** `docs/superpowers/specs/2026-07-07-multipage-website-design.md`

## Global Constraints

- No external network requests anywhere: no CDN fonts/scripts/images. Inline SVG only.
- All internal links are relative and point at explicit files (`destinations/index.html`, never `destinations/`), so pages work over `file://` and on any static host. From inside `destinations/`, links to root pages use `../`.
- Every page has a unique `<title>` (format: `Page Name — Ahmanar`) and unique `<meta name="description">`.
- Palette (already defined as CSS vars in the extracted stylesheet): blue `#4A8FB5`, blue-dark `#35708F`, blue-pale `#EAF4F8`, terracotta `#D9764A`, sand `#F6EFE6`, ink `#1E2B33`. White background dominant.
- `index1.html` is the user's backup of the original single-page site: never modify or delete it.
- Contact email is `mastermajidosse@gmail.com` (the `hello@ahmanar.app` shown in footers is decorative copy until the domain exists — keep it in footers, but every actionable mailto uses the gmail address).
- Every page: `<meta charset="UTF-8">`, `<meta name="viewport" content="width=device-width, initial-scale=1.0">`, `<link rel="icon" type="image/png" href="logo.png">` (`../logo.png` from destinations/).
- Commit after every task. This repo has no remote; commit only, never push.
- Working directory for all commands: `/Users/mac/Desktop/projects/ahmanar`.

## Shared reference: page chrome

Defined once here; tasks say which variant to use. **Root variant** (files in repo root):

```html
<header>
  <div class="container">
    <nav>
      <a class="brand" href="index.html">
        <img src="logo.png" alt="Ahmanar logo">
        ahmanar
      </a>
      <ul class="nav-links" id="navLinks">
        <li><a href="index.html">Home</a></li>
        <li><a href="about.html">About</a></li>
        <li><a href="destinations/index.html">Destinations</a></li>
        <li><a href="community.html">Community</a></li>
        <li><a href="contact.html">Contact</a></li>
        <li><a class="btn btn-primary" href="index.html#download">Get the app</a></li>
      </ul>
      <button class="menu-toggle" id="menuToggle" aria-label="Toggle menu">
        <span></span><span></span><span></span>
      </button>
    </nav>
  </div>
</header>
```

The link for the page being built gets `class="active" aria-current="page"` (on the Home page that is the Home link, etc.).

**Root variant footer:**

```html
<footer>
  <div class="container">
    <div class="footer-inner">
      <div class="footer-brand">
        <a class="brand" href="index.html">
          <img src="logo.png" alt="Ahmanar logo">
          ahmanar
        </a>
        <p>Travel, meet people, and enjoy Morocco. Your ultimate travel companion, made with ❤️ in Morocco.</p>
      </div>
      <div class="footer-links">
        <div>
          <h5>Explore</h5>
          <ul>
            <li><a href="about.html">About Ahmanar</a></li>
            <li><a href="destinations/index.html">Destinations</a></li>
            <li><a href="community.html">Community</a></li>
          </ul>
        </div>
        <div>
          <h5>App</h5>
          <ul>
            <li><a href="index.html#download">Download</a></li>
            <li><a href="index.html#how">How it works</a></li>
          </ul>
        </div>
        <div>
          <h5>Contact</h5>
          <ul>
            <li><a href="mailto:mastermajidosse@gmail.com">Email us</a></li>
            <li><a href="#">Instagram</a></li>
            <li><a href="#">TikTok</a></li>
          </ul>
        </div>
      </div>
    </div>
    <div class="copyright">© 2026 Ahmanar. All rights reserved. Bslama, see you in Morocco! 🇲🇦</div>
  </div>
</footer>
```

**Destinations variant** (files in `destinations/`): identical, except prefix root-relative targets with `../` — `../index.html`, `../about.html`, `../community.html`, `../contact.html`, `../index.html#download`, `../index.html#how`, `../logo.png`, and the Destinations nav link becomes `index.html`. The favicon link in `<head>` becomes `../logo.png`, the stylesheet `../css/styles.css`, the script `../js/main.js`.

**Head template** (every page; adjust title/description/paths):

```html
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>PAGE — Ahmanar</title>
<meta name="description" content="PAGE-SPECIFIC DESCRIPTION">
<link rel="icon" type="image/png" href="logo.png">
<link rel="stylesheet" href="css/styles.css">
```

**Script include** (bottom of `<body>`, every page): `<script src="js/main.js"></script>` (`../js/main.js` from destinations/).

**Screenshot verification command** (used throughout; replace PAGE and OUT):

```bash
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"$CHROME" --headless --disable-gpu --window-size=1280,4500 \
  --screenshot="/private/tmp/claude-501/-Users-mac-Desktop-projects-ahmanar/83541d24-4563-4739-9e95-471d93c5baba/scratchpad/OUT.png" \
  "file:///Users/mac/Desktop/projects/ahmanar/PAGE" 2>/dev/null && echo OK
```

Expected: `OK`, then Read the PNG and confirm layout matches the task's description (no overlapping text, nav/footer present, styles applied — a completely unstyled page means the stylesheet path is wrong).

---

### Task 1: Shared assets + new home page

**Files:**
- Create: `css/styles.css`
- Create: `js/main.js`
- Create: `index.html`
- Reference (read-only): `index1.html`

**Interfaces:**
- Produces: `css/styles.css` with all existing classes from `index1.html` (`.container`, `.btn`, `.pillar(s)`, `.dest-card`, `.quote`, `.stats`, `.download`, `.reveal`, etc.) plus new classes `.page-hero`, `.section-cta`, `.prose`, `.todo-list`, `.tips-card`, `.callout`, `.prevnext`, `.faq`, `.meetups`, `.btn-lg`, `.dest-banner`, `a.dest-card`, `.nav-links a.active`. All later tasks style themselves exclusively with these.
- Produces: `js/main.js` exposing no API — it wires `#menuToggle`/`#navLinks` and `.reveal` elements on DOMContentLoaded. Every page just includes it.
- Produces: `index.html` whose nav/footer are the canonical root-variant chrome later tasks copy.

- [ ] **Step 1: Create `css/styles.css`**

Copy everything between `<style>` and `</style>` in `index1.html` (the existing rules, starting at `:root {` and ending with the `@media (max-width: 520px)` block) into `css/styles.css` unchanged, then append:

```css
/* ---------- Multi-page additions ---------- */
.nav-links a.active { color: var(--blue); font-weight: 700; }

.section-cta { text-align: center; margin-top: 44px; }

.page-hero {
  padding: 76px 0 60px;
  text-align: center;
  background: linear-gradient(180deg, var(--blue-pale) 0%, #FFFFFF 100%);
}
.page-hero h1 {
  font-size: clamp(2rem, 4.5vw, 3rem);
  letter-spacing: -0.03em;
  font-weight: 800;
  margin: 14px 0 12px;
}
.page-hero p { color: var(--ink-soft); font-size: 1.1rem; max-width: 560px; margin: 0 auto; }

.prose { max-width: 720px; margin: 0 auto; }
.prose h2 { font-size: 1.6rem; letter-spacing: -0.02em; margin-bottom: 14px; }
.prose p { color: var(--ink-soft); margin-bottom: 16px; }
.prose > h2:not(:first-child) { margin-top: 40px; }

a.dest-card { display: block; text-decoration: none; color: inherit; }

.dest-banner svg { display: block; width: 100%; height: 320px; }
@media (max-width: 600px) { .dest-banner svg { height: 220px; } }

.todo-list {
  max-width: 720px; margin: 0 auto;
  display: grid; gap: 14px;
  list-style: none; padding: 0;
}
.todo-list li {
  display: flex; gap: 14px; align-items: baseline;
  background: var(--white);
  border: 1px solid rgba(30, 43, 51, 0.07);
  border-radius: 14px;
  padding: 16px 20px;
  box-shadow: var(--shadow);
  color: var(--ink-soft);
}
.todo-list li strong { color: var(--ink); }
.todo-list .n {
  width: 28px; height: 28px; border-radius: 50%;
  background: var(--blue-pale); color: var(--blue-dark);
  font-weight: 700; font-size: 0.85rem;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0; align-self: center;
}

.tips-card {
  max-width: 720px; margin: 0 auto;
  background: var(--sand);
  border-radius: var(--radius);
  padding: 36px;
}
.tips-card h2 { font-size: 1.4rem; margin-bottom: 20px; letter-spacing: -0.02em; }
.tips-card dl { display: grid; gap: 18px; margin: 0; }
.tips-card dt {
  font-weight: 700; font-size: 0.8rem;
  text-transform: uppercase; letter-spacing: 0.08em;
  color: var(--terracotta);
}
.tips-card dd { color: var(--ink-soft); margin: 4px 0 0 0; }

.callout {
  max-width: 720px; margin: 0 auto;
  background: var(--blue-pale);
  border-radius: var(--radius);
  padding: 36px;
  text-align: center;
}
.callout h2 { font-size: 1.4rem; letter-spacing: -0.02em; margin-bottom: 10px; }
.callout p { color: var(--ink-soft); margin-bottom: 22px; }

.prevnext {
  max-width: 720px; margin: 0 auto;
  display: flex; justify-content: space-between;
  gap: 16px; flex-wrap: wrap;
}
.prevnext a { text-decoration: none; font-weight: 600; color: var(--blue); }
.prevnext a:hover { color: var(--blue-dark); }

.faq { max-width: 720px; margin: 0 auto; display: grid; gap: 14px; }
.faq details {
  border: 1px solid rgba(30, 43, 51, 0.1);
  border-radius: 14px;
  padding: 18px 22px;
  background: var(--white);
}
.faq summary { font-weight: 600; cursor: pointer; }
.faq details p { color: var(--ink-soft); margin-top: 10px; }

.meetups { display: grid; grid-template-columns: repeat(2, 1fr); gap: 26px; }
@media (max-width: 700px) { .meetups { grid-template-columns: 1fr; } }
.meetups .icon-emoji {
  width: 60px; height: 60px; border-radius: 16px;
  background: var(--blue-pale);
  display: flex; align-items: center; justify-content: center;
  font-size: 1.6rem; margin-bottom: 22px;
}
.meetups .pillar:nth-child(2) .icon-emoji { background: var(--terracotta-pale); }
.meetups .pillar:nth-child(3) .icon-emoji { background: var(--sand); }
.meetups .pillar:nth-child(4) .icon-emoji { background: var(--blue-pale); }

.btn-lg { padding: 18px 42px; font-size: 1.1rem; }
```

- [ ] **Step 2: Create `js/main.js`**

```js
// Mobile menu
const toggle = document.getElementById('menuToggle');
const links = document.getElementById('navLinks');
toggle.addEventListener('click', () => links.classList.toggle('open'));
links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => links.classList.remove('open')));

// Scroll reveal
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
```

(Include with `<script src="js/main.js"></script>` at the end of `<body>` — no `defer` needed there.)

- [ ] **Step 3: Create `index.html` from `index1.html`**

Copy `index1.html` to `index.html` (`cp index1.html index.html`), then make these exact edits:

3a. In `<head>`, replace the entire `<style>…</style>` block with:

```html
<link rel="stylesheet" href="css/styles.css">
```

3b. At the bottom of `<body>`, replace the entire `<script>…</script>` block with:

```html
<script src="js/main.js"></script>
```

3c. Replace the `<ul class="nav-links" id="navLinks">…</ul>` block with the root-variant nav list (see "Shared reference"), with the Home link marked active:

```html
<ul class="nav-links" id="navLinks">
  <li><a href="index.html" class="active" aria-current="page">Home</a></li>
  <li><a href="about.html">About</a></li>
  <li><a href="destinations/index.html">Destinations</a></li>
  <li><a href="community.html">Community</a></li>
  <li><a href="contact.html">Contact</a></li>
  <li><a class="btn btn-primary" href="index.html#download">Get the app</a></li>
</ul>
```

3d. In the pillars section (`<section id="about">`), immediately after the closing `</div>` of `<div class="pillars">`, insert:

```html
<div class="section-cta reveal">
  <a class="btn btn-ghost" href="about.html">Read our story →</a>
</div>
```

3e. In the destinations section (`<section id="destinations">`): delete the last three `.dest-card` divs (Essaouira, Atlas Mountains, Fes), keeping Chefchaouen, Sahara & Merzouga, and Marrakech. Convert each kept card from `<div class="dest-card reveal">…</div>` to an anchor — `<a class="dest-card reveal" href="destinations/chefchaouen.html">…</a>`, `<a class="dest-card reveal" href="destinations/sahara.html">…</a>`, `<a class="dest-card reveal" href="destinations/marrakech.html">…</a>` (only the wrapper tag and href change; inner content untouched). Then, after the closing `</div>` of `<div class="dest-grid">`, insert:

```html
<div class="section-cta reveal">
  <a class="btn btn-primary" href="destinations/index.html">Explore all destinations →</a>
</div>
```

3f. In the community section (`<section id="community">`): keep the `.section-head` and `.stats` blocks unchanged. Replace the entire `<div class="testimonials">…</div>` block with a single centered quote plus a CTA:

```html
<div class="quote reveal" style="max-width: 560px; margin: 0 auto;">
  <p>"I landed in Marrakech alone and left with friends from four countries. The tea meetup on my first night changed my whole trip."</p>
  <div class="who">
    <div class="avatar" style="background:#4A8FB5;">L</div>
    <div>
      <div class="name">Lena</div>
      <div class="from">Traveler from Germany</div>
    </div>
  </div>
</div>
<div class="section-cta reveal">
  <a class="btn btn-ghost" href="community.html">Meet the community →</a>
</div>
```

3g. Replace the entire `<footer>…</footer>` with the root-variant footer from "Shared reference".

3h. Update the two `.brand` anchors (header and footer) from `href="#top"` to `href="index.html"`.

- [ ] **Step 4: Verify rendering**

Run the screenshot command with `PAGE=index.html`, `OUT=t1-home`. Read the PNG. Expected: identical styling to the original site; destinations section shows exactly 3 cards + "Explore all destinations →" button; community section shows stats + one quote + "Meet the community →"; "Read our story →" under the pillars; Home highlighted in nav.

- [ ] **Step 5: Commit**

```bash
git add css/styles.css js/main.js index.html
git commit -m "feat: extract shared CSS/JS and add multi-page home page

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 2: About page

**Files:**
- Create: `about.html`

**Interfaces:**
- Consumes: `css/styles.css` classes and root-variant chrome from `index.html` (copy its `<header>`, download banner `<section id="download">` won't be copied — see below, and `<footer>` verbatim, then adjust the active nav link).
- Produces: `about.html` — the canonical inner-page shell that Tasks 3–5 copy (head + header + `.page-hero` + content sections + CTA + footer + script include).

- [ ] **Step 1: Create `about.html`**

Head per template with:
- title: `About — Ahmanar`
- description: `The story behind Ahmanar: why we built one app for traveling, meeting people, and enjoying Morocco.`

Copy `<header>` from `index.html`, moving `class="active" aria-current="page"` from the Home link to the About link. Body content between header and footer:

```html
<section class="page-hero">
  <div class="container">
    <span class="eyebrow">Our story</span>
    <h1>The story behind Ahmanar</h1>
    <p>Why we built one app for traveling, meeting people, and enjoying Morocco.</p>
  </div>
</section>

<section>
  <div class="container prose reveal">
    <h2>Our mission</h2>
    <p>The best moments in Morocco rarely happen on a schedule. They happen when a shopkeeper in Fes invites you in for tea, when a stranger in a grand taxi becomes a travel buddy, when someone's grandmother teaches you how a real tajine is made.</p>
    <p>Ahmanar's mission is to make those moments easier to find. We put trip planning, real local knowledge, and a community of travelers and hosts in one app — so that anyone, from a first-time visitor to a seasoned explorer, can experience Morocco the way it deserves to be experienced: together.</p>
    <h2>Why Morocco?</h2>
    <p>Few countries pack this much into a day's drive: Atlantic surf in the morning, High Atlas passes at noon, Saharan dunes by sunset. Thousand-year-old medinas sit an hour from ski slopes; blue mountain towns overlook green valleys.</p>
    <p>But what really makes Morocco is its people. Hospitality here isn't a service — it's a culture. Ahmanar is built in Morocco, by people who call it home, to share that welcome with the world.</p>
  </div>
</section>

<section>
  <div class="container">
    <div class="section-head reveal">
      <span class="tag">What we believe</span>
      <h2>Our values</h2>
    </div>
    <div class="pillars">
      <div class="pillar reveal">
        <div class="icon" style="background: var(--blue-pale); font-size: 1.6rem;">🤝</div>
        <h3>Community first</h3>
        <p>People make the journey. Every feature starts from one question: does it help travelers and locals meet, share, and trust each other?</p>
      </div>
      <div class="pillar reveal">
        <div class="icon" style="background: var(--terracotta-pale); font-size: 1.6rem;">🫖</div>
        <h3>Authentic experiences</h3>
        <p>We highlight the Morocco locals love — family-run riads, neighborhood food, small artisans — not just the checklist sights.</p>
      </div>
      <div class="pillar reveal">
        <div class="icon" style="background: var(--sand); font-size: 1.6rem;">🌍</div>
        <h3>Respect for local culture</h3>
        <p>We help visitors travel thoughtfully: fair prices for hosts and guides, cultural tips, and support for the communities that welcome them.</p>
      </div>
    </div>
  </div>
</section>

<section>
  <div class="container">
    <div class="download reveal">
      <h2>Come travel with us</h2>
      <p>Download Ahmanar and be part of the story from the beginning.</p>
      <div class="store-badges">
        <a class="btn btn-primary btn-lg" style="background: #fff; color: var(--blue-dark);" href="index.html#download">Get the app</a>
      </div>
    </div>
  </div>
</section>
```

Then the root-variant footer and `<script src="js/main.js"></script>`.

- [ ] **Step 2: Verify rendering**

Screenshot with `PAGE=about.html`, `OUT=t2-about`. Expected: pale-blue gradient page hero, two prose sections, three value cards with emoji icons, blue CTA banner, footer; About highlighted in nav.

- [ ] **Step 3: Commit**

```bash
git add about.html
git commit -m "feat: add about page

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 3: Community page

**Files:**
- Create: `community.html`
- Reference (read-only): `about.html` (shell), `index1.html` (stats + original 3 testimonials markup)

**Interfaces:**
- Consumes: shell from `about.html`; `.stats`, `.testimonials`, `.quote`, `.meetups`, `.pillar`, `.prose` styles from `css/styles.css`.

- [ ] **Step 1: Create `community.html`**

Copy `about.html`, set:
- title: `Community — Ahmanar`
- description: `Meet the Ahmanar community: travelers and locals sharing meetups, road trips, and real Moroccan experiences.`
- Active nav link: Community.

Replace everything between `</header>` and `<footer>` with:

```html
<section class="page-hero">
  <div class="container">
    <span class="eyebrow">Our community</span>
    <h1>Travelers &amp; locals, together</h1>
    <p>Ahmanar is built around people. Every meetup, tip, and shared taxi ride makes the community stronger.</p>
  </div>
</section>

<section style="padding-top: 56px;">
  <div class="container">
    <div class="stats">
      <div class="stat reveal"><strong>10K+</strong><span>Travelers connected</span></div>
      <div class="stat reveal"><strong>40+</strong><span>Cities &amp; regions covered</span></div>
      <div class="stat reveal"><strong>500+</strong><span>Meetups organized</span></div>
      <div class="stat reveal"><strong>4.8★</strong><span>Average community rating</span></div>
    </div>
  </div>
</section>

<section>
  <div class="container">
    <div class="section-head reveal">
      <span class="tag">Meetups</span>
      <h2>How people connect on Ahmanar</h2>
    </div>
    <div class="meetups">
      <div class="pillar reveal">
        <div class="icon-emoji">🍵</div>
        <h3>Tea &amp; tajine evenings</h3>
        <p>The classic Ahmanar icebreaker: locals and travelers around one table, mint tea flowing, stories traded over a shared tajine.</p>
      </div>
      <div class="pillar reveal">
        <div class="icon-emoji">🚕</div>
        <h3>Shared taxis &amp; road trips</h3>
        <p>Split a grand taxi to the coast or team up for a desert road trip — cheaper for everyone, and the ride becomes part of the adventure.</p>
      </div>
      <div class="pillar reveal">
        <div class="icon-emoji">🕌</div>
        <h3>City walks with locals</h3>
        <p>See the medina through the eyes of someone who grew up in it — the shortcuts, the best msemen stand, the rooftop nobody knows.</p>
      </div>
      <div class="pillar reveal">
        <div class="icon-emoji">🏄</div>
        <h3>Surf &amp; hike crews</h3>
        <p>Dawn surf sessions in Taghazout, weekend summits in the Atlas — find your crew for anything active, whatever your level.</p>
      </div>
    </div>
  </div>
</section>

<section>
  <div class="container">
    <div class="section-head reveal">
      <span class="tag">Stories</span>
      <h2>Voices from the road</h2>
    </div>
    <div class="testimonials">
      <div class="quote reveal">
        <p>"I landed in Marrakech alone and left with friends from four countries. The tea meetup on my first night changed my whole trip."</p>
        <div class="who">
          <div class="avatar" style="background:#4A8FB5;">L</div>
          <div>
            <div class="name">Lena</div>
            <div class="from">Traveler from Germany</div>
          </div>
        </div>
      </div>
      <div class="quote reveal">
        <p>"As a local guide in Fes, Ahmanar lets me share the medina I grew up in with people who really want to understand it — not just photograph it."</p>
        <div class="who">
          <div class="avatar" style="background:#D9764A;">Y</div>
          <div>
            <div class="name">Youssef</div>
            <div class="from">Local host, Fes</div>
          </div>
        </div>
      </div>
      <div class="quote reveal">
        <p>"We split a grand taxi to Merzouga with two travelers we met on the app. Three days in the desert, half the price, twice the fun."</p>
        <div class="who">
          <div class="avatar" style="background:#B08D4F;">A</div>
          <div>
            <div class="name">Amira &amp; Sam</div>
            <div class="from">Travelers from the UK</div>
          </div>
        </div>
      </div>
      <div class="quote reveal">
        <p>"I'm from Casablanca and I use Ahmanar in my own country. Last month I showed two Brazilians my favorite fish market — now I have a couch in São Paulo."</p>
        <div class="who">
          <div class="avatar" style="background:#35708F;">O</div>
          <div>
            <div class="name">Omar</div>
            <div class="from">Local, Casablanca</div>
          </div>
        </div>
      </div>
      <div class="quote reveal">
        <p>"The sunset hike to the Spanish Mosque in Chefchaouen was posted at noon. By 6pm we were eleven people from six countries watching the blue city light up."</p>
        <div class="who">
          <div class="avatar" style="background:#D9764A;">C</div>
          <div>
            <div class="name">Chloé</div>
            <div class="from">Traveler from France</div>
          </div>
        </div>
      </div>
      <div class="quote reveal">
        <p>"Our family has run desert camps for three generations. Ahmanar brings us travelers who come for the silence and the stars — the Sahara we love to share."</p>
        <div class="who">
          <div class="avatar" style="background:#B08D4F;">K</div>
          <div>
            <div class="name">Karim</div>
            <div class="from">Camp host, Merzouga</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<section>
  <div class="container prose reveal">
    <h2>A community that looks out for each other</h2>
    <p>Everyone on Ahmanar has a real profile, and every meetup and experience can be rated by the people who were there. Local hosts are verified before they can guide, and simple report tools keep the community safe and welcoming. Good travelers and great hosts rise; that's the whole system.</p>
  </div>
</section>

<section>
  <div class="container">
    <div class="download reveal">
      <h2>Your people are already here</h2>
      <p>Join travelers and locals exploring Morocco together.</p>
      <div class="store-badges">
        <a class="btn btn-primary btn-lg" style="background: #fff; color: var(--blue-dark);" href="index.html#download">Get the app</a>
      </div>
    </div>
  </div>
</section>
```

- [ ] **Step 2: Verify rendering**

Screenshot with `PAGE=community.html`, `OUT=t3-community` (bump window height to 6000). Expected: hero, 4 stats, 2×2 meetup grid with emoji icons, 6 testimonials in 3-column grid (2 rows), trust prose, CTA banner; Community highlighted in nav.

- [ ] **Step 3: Commit**

```bash
git add community.html
git commit -m "feat: add community page

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 4: Contact page

**Files:**
- Create: `contact.html`

**Interfaces:**
- Consumes: shell from `about.html`; `.btn-lg`, `.faq`, `.section-cta` styles.

- [ ] **Step 1: Create `contact.html`**

Copy `about.html`, set:
- title: `Contact — Ahmanar`
- description: `Get in touch with the Ahmanar team — questions, ideas, partnerships, or joining as a local host.`
- Active nav link: Contact.

Replace everything between `</header>` and `<footer>` with:

```html
<section class="page-hero">
  <div class="container">
    <span class="eyebrow">Contact</span>
    <h1>Say salam 👋</h1>
    <p>Questions, ideas, partnerships, press — we read everything and reply fast.</p>
  </div>
</section>

<section style="text-align: center; padding-top: 56px;">
  <div class="container reveal">
    <a class="btn btn-primary btn-lg" href="mailto:mastermajidosse@gmail.com?subject=Hello%20Ahmanar">✉️ &nbsp;Email us</a>
    <p style="color: var(--ink-soft); margin-top: 18px; font-size: 0.95rem;">Opens your mail app — or write to us directly at <strong>mastermajidosse@gmail.com</strong>.</p>
    <div class="section-cta">
      <a class="btn btn-ghost" href="#">Instagram</a>
      &nbsp;
      <a class="btn btn-ghost" href="#">TikTok</a>
    </div>
  </div>
</section>

<section>
  <div class="container">
    <div class="section-head reveal">
      <span class="tag">FAQ</span>
      <h2>Quick answers</h2>
    </div>
    <div class="faq reveal">
      <details>
        <summary>Is Ahmanar free?</summary>
        <p>Yes — downloading Ahmanar and joining the community is free. Some experiences booked through the app may be paid, and that money goes to the local hosts who run them.</p>
      </details>
      <details>
        <summary>When does the app launch?</summary>
        <p>We're building the first version right now. Email us and we'll add you to the early-access list — you'll be the first to know.</p>
      </details>
      <details>
        <summary>How do I become a local host?</summary>
        <p>Send us an email with your city and what you'd love to share — a walk, a meal, a hike, a craft. We verify every host personally before they go live.</p>
      </details>
      <details>
        <summary>Which cities does Ahmanar cover?</summary>
        <p>We're launching with Marrakech, Fes, Chefchaouen, Essaouira, the Atlas Mountains, and the Sahara around Merzouga — with more cities and regions coming soon.</p>
      </details>
    </div>
  </div>
</section>
```

(No download banner on this page — the primary action here is the email button.)

- [ ] **Step 2: Verify rendering**

Screenshot with `PAGE=contact.html`, `OUT=t4-contact`. Expected: hero, large blue email button with helper text, two ghost social buttons, 4-item FAQ; Contact highlighted in nav. Also confirm the mailto: click target by grepping:

```bash
grep -c 'mailto:mastermajidosse@gmail.com' contact.html
```

Expected: `2` (button + footer).

- [ ] **Step 3: Commit**

```bash
git add contact.html
git commit -m "feat: add contact page

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 5: Destinations overview page

**Files:**
- Create: `destinations/index.html`
- Reference (read-only): `index1.html` (source of all six `.dest-card` blocks with their SVG scenes), `about.html` (shell)

**Interfaces:**
- Consumes: the six `.dest-card` blocks from `index1.html`'s `<section id="destinations">`; destinations-variant chrome (see "Shared reference": all root links prefixed `../`).
- Produces: `destinations/index.html` — the file whose header/footer Task 6 copies (it has the correct `../` paths).

- [ ] **Step 1: Create `destinations/index.html`**

Head per template with `../` paths (`../logo.png`, `../css/styles.css`), plus:
- title: `Destinations — Ahmanar`
- description: `Explore Morocco with Ahmanar: Marrakech, Chefchaouen, the Sahara, Essaouira, the Atlas Mountains, and Fes.`

Header/footer: destinations-variant chrome, Destinations link active (`<a href="index.html" class="active" aria-current="page">Destinations</a>`).

Body between header and footer:

```html
<section class="page-hero">
  <div class="container">
    <span class="eyebrow">Ideas &amp; inspiration</span>
    <h1>Where will Ahmanar take you?</h1>
    <p>Six places to start. Every one of them has travelers and locals waiting to meet you.</p>
  </div>
</section>

<section style="padding-top: 56px;">
  <div class="container">
    <div class="dest-grid">
      <!-- six cards here -->
    </div>
  </div>
</section>
```

For the six cards: copy each `.dest-card` block from `index1.html` **in this order** — Marrakech, Chefchaouen, Sahara & Merzouga, Essaouira, Atlas Mountains, Fes — converting each wrapper from `<div class="dest-card reveal">` to `<a class="dest-card reveal" href="FILE">` with hrefs `marrakech.html`, `chefchaouen.html`, `sahara.html`, `essaouira.html`, `atlas.html`, `fes.html` (plain filenames — same folder). Inner SVG scenes and `.dest-body` content unchanged.

End of body: `<script src="../js/main.js"></script>`.

- [ ] **Step 2: Verify rendering**

Screenshot with `PAGE=destinations/index.html`, `OUT=t5-dest-index`. Expected: hero + 3×2 grid of six illustrated cards, fully styled (if unstyled, the `../css/styles.css` path is wrong); Destinations highlighted in nav.

- [ ] **Step 3: Commit**

```bash
git add destinations/index.html
git commit -m "feat: add destinations overview page

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 6: Marrakech detail page (template for all detail pages)

**Files:**
- Create: `destinations/marrakech.html`
- Reference (read-only): `destinations/index.html` (chrome), `index1.html` (Marrakech SVG scene)

**Interfaces:**
- Consumes: destinations-variant chrome from `destinations/index.html`; `.dest-banner`, `.prose`, `.todo-list`, `.tips-card`, `.callout`, `.prevnext` styles.
- Produces: `destinations/marrakech.html` — the exact template Task 7 copies for the other five pages. Section order is fixed: banner → intro → things to do → tips → callout → prevnext.

- [ ] **Step 1: Create `destinations/marrakech.html`**

Head (destinations-variant paths) with:
- title: `Marrakech — Ahmanar`
- description: `Marrakech travel guide on Ahmanar: Jemaa el-Fna, the souks, gardens, rooftop cafés, and how to meet fellow travelers in the Red City.`

Header: copy from `destinations/index.html` (Destinations stays the active link on all detail pages).

Body between header and footer:

```html
<section class="dest-banner" style="padding: 0;">
  <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Marrakech illustration">
    <!-- copy the full inner content of the Marrakech scene SVG from index1.html unchanged -->
  </svg>
</section>

<section style="padding-bottom: 48px;">
  <div class="container prose reveal">
    <span class="eyebrow">City life &amp; food</span>
    <h1 style="font-size: clamp(2rem, 4.5vw, 2.8rem); letter-spacing: -0.03em; margin: 14px 0 16px;">Marrakech</h1>
    <p>They call it the Red City, but Marrakech is really every color at once: pink walls, green gardens, blue Majorelle, golden light on the Koutoubia at sunset. It's Morocco's most intense city — loud, warm, theatrical — and the easiest place in the country to fall into an adventure within an hour of landing.</p>
    <p>It's also Ahmanar's busiest community: meetups happen here almost every night.</p>
  </div>
</section>

<section style="padding-top: 0; padding-bottom: 48px;">
  <div class="container">
    <div class="section-head reveal" style="margin-bottom: 32px;">
      <span class="tag">Don't miss</span>
      <h2>Top things to do</h2>
    </div>
    <ol class="todo-list reveal">
      <li><span class="n">1</span><span><strong>Jemaa el-Fna at dusk</strong> — the square wakes up as the sun drops: storytellers, musicians, and a hundred food stalls firing up at once.</span></li>
      <li><span class="n">2</span><span><strong>Get lost in the souks</strong> — leather, lanterns, spices, carpets. Getting lost is the point; haggling is the sport.</span></li>
      <li><span class="n">3</span><span><strong>Bahia Palace &amp; Ben Youssef Madrasa</strong> — the finest zellige and carved cedar in the city, best early before the crowds.</span></li>
      <li><span class="n">4</span><span><strong>Jardin Majorelle</strong> — the cobalt-blue garden made famous by Yves Saint Laurent; book tickets online to skip the line.</span></li>
      <li><span class="n">5</span><span><strong>Rooftop café hour</strong> — mint tea with a Koutoubia view while the swifts circle at sunset.</span></li>
      <li><span class="n">6</span><span><strong>Day trip to the Ourika Valley</strong> — waterfalls and Berber villages under an hour from the medina.</span></li>
    </ol>
  </div>
</section>

<section style="padding-top: 0; padding-bottom: 48px;">
  <div class="container">
    <div class="tips-card reveal">
      <h2>Good to know</h2>
      <dl>
        <div><dt>Best time to visit</dt><dd>March–May and October–November: warm days, cool nights. Summer regularly passes 40°C.</dd></div>
        <div><dt>Getting there</dt><dd>Marrakech–Menara airport (RAK) has direct flights from most of Europe; comfortable trains connect from Casablanca in about 3 hours.</dd></div>
        <div><dt>Budget feel</dt><dd>Something for everyone: dorm beds and street food for a few euros, beautiful mid-range riads around €40–80 a night.</dd></div>
      </dl>
    </div>
  </div>
</section>

<section style="padding-top: 0; padding-bottom: 48px;">
  <div class="container">
    <div class="callout reveal">
      <h2>Meet travelers in Marrakech</h2>
      <p>Tea meetups, food-stall crawls, and day-trip crews are forming on Ahmanar right now.</p>
      <a class="btn btn-primary" href="../community.html">See the community →</a>
    </div>
  </div>
</section>

<section style="padding-top: 0;">
  <div class="container">
    <div class="prevnext">
      <a href="fes.html">← Fes</a>
      <a href="chefchaouen.html">Chefchaouen →</a>
    </div>
  </div>
</section>
```

Footer: copy from `destinations/index.html`. Script: `<script src="../js/main.js"></script>`.

- [ ] **Step 2: Verify rendering**

Screenshot with `PAGE=destinations/marrakech.html`, `OUT=t6-marrakech`. Expected: full-width terracotta Marrakech banner (320px tall, edge to edge), intro, 6-item numbered list, sand tips card, pale-blue callout, prev/next links.

- [ ] **Step 3: Commit**

```bash
git add destinations/marrakech.html
git commit -m "feat: add Marrakech destination page

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 7: Remaining five destination pages

**Files:**
- Create: `destinations/chefchaouen.html`, `destinations/sahara.html`, `destinations/essaouira.html`, `destinations/atlas.html`, `destinations/fes.html`
- Reference (read-only): `destinations/marrakech.html` (template), `index1.html` (SVG scenes)

**Interfaces:**
- Consumes: `destinations/marrakech.html` structure — for each new page, copy the whole file, then replace: `<title>`, meta description, banner SVG inner content + aria-label, eyebrow chip text, `<h1>`, the two intro `<p>`s, the six `.todo-list` items, the three `dl` tips, the callout heading/text, and the two `.prevnext` links. Everything else stays identical.

Prev/next chain (wrapping): Marrakech → Chefchaouen → Sahara → Essaouira → Atlas → Fes → Marrakech.

- [ ] **Step 1: Create `destinations/chefchaouen.html`**

- title: `Chefchaouen — Ahmanar`; description: `Chefchaouen travel guide on Ahmanar: the blue medina, the Spanish Mosque sunset hike, Rif mountain trails, and meetups with fellow travelers.`
- Banner: Chefchaouen SVG scene from `index1.html`, aria-label "Chefchaouen illustration".
- Eyebrow: `Culture &amp; photography`; H1: `Chefchaouen`.
- Intro: `<p>Every shade of blue you can imagine, painted onto a mountain town in the Rif. Chefchaouen is small, calm, and almost impossibly photogenic — the place travelers plan two days for and stay five.</p><p>The pace here is slow on purpose. Come down from the hikes, order a nous-nous, and watch the town turn indigo at dusk.</p>`
- Things to do:
  1. **Blue medina photo walk** — wander without a map; every corner is a postcard, and the light is best before 9am.
  2. **Spanish Mosque at sunset** — an easy 30-minute hike to the classic panorama of the whole blue town.
  3. **Ras El Maa waterfall** — where the town meets the mountain spring; join locals cooling off and doing laundry the traditional way.
  4. **Plaza Uta el-Hammam** — café-lined main square under the kasbah, perfect for people-watching over tea.
  5. **Hike Talassemtane National Park** — cedar forests and God's Bridge, a natural stone arch, an easy day trip.
  6. **Taste the local goat cheese** — the Rif specialty, best fresh from the morning market.
- Tips: Best time — `April–June and September–October: green valleys and mild days; winters are wet and surprisingly cold.` Getting there — `No airport or train: take a CTM bus from Tangier (~2.5 hours) or Fes (~4 hours) — book a day ahead in high season.` Budget feel — `One of Morocco's most affordable stops: guesthouses in the blue medina from around €20.`
- Callout: `Meet travelers in Chefchaouen` / `Sunset-hike groups and medina photo walks are the local favorites on Ahmanar.`
- Prevnext: `<a href="marrakech.html">← Marrakech</a>` / `<a href="sahara.html">Sahara &amp; Merzouga →</a>`

- [ ] **Step 2: Create `destinations/sahara.html`**

- title: `Sahara & Merzouga — Ahmanar`; description: `Sahara travel guide on Ahmanar: camel treks over Erg Chebbi, Berber desert camps, sandboarding, stargazing, and finding a desert crew.`
- Banner: Sahara SVG scene, aria-label "Sahara desert illustration".
- Eyebrow: `Adventure`; H1: `Sahara &amp; Merzouga`.
- Intro: `<p>The dunes of Erg Chebbi rise 150 meters out of flat stone desert like a sea that froze mid-wave. This is the Morocco of childhood imagination — camel caravans, Berber camps, and silence so complete you can hear your own heartbeat.</p><p>Almost everyone comes with a group, and Ahmanar is where those groups form: sharing a desert tour cuts the cost in half and doubles the campfire.</p>`
- Things to do:
  1. **Camel trek at golden hour** — ride into the dunes as the sand turns from gold to deep orange to red.
  2. **Sleep in a Berber camp** — drums around the fire, tagine under the stars, and a silence you'll never forget.
  3. **Sandboarding on Erg Chebbi** — snowboarding's warmer, softer cousin; falling is part of the fun.
  4. **Stargazing** — zero light pollution: the Milky Way from horizon to horizon on a clear night.
  5. **Khamlia village** — home of Gnawa music; catch a live session with tea between sets.
  6. **Sunrise from the high dunes** — set the alarm, climb in the dark, watch the desert light up.
- Tips: Best time — `October–April. Summer exceeds 45°C; winter days are perfect but nights drop near freezing — pack warm layers.` Getting there — `Most travelers share a 2–3 day tour from Marrakech (~9h drive) or Fes (~7h); there are also flights to nearby Errachidia.` Budget feel — `Shared desert tours with camp night from roughly €80–150 per person — cheaper when you fill the 4x4 with people from the app.`
- Callout: `Find your desert crew` / `Travelers are teaming up for Merzouga tours on Ahmanar every week — share the ride, split the cost.`
- Prevnext: `<a href="chefchaouen.html">← Chefchaouen</a>` / `<a href="essaouira.html">Essaouira →</a>`

- [ ] **Step 3: Create `destinations/essaouira.html`**

- title: `Essaouira — Ahmanar`; description: `Essaouira travel guide on Ahmanar: the windy medina, port seafood, kitesurfing, gnawa music, and beach days with new friends.`
- Banner: Essaouira SVG scene, aria-label "Essaouira coast illustration".
- Eyebrow: `Coast &amp; music`; H1: `Essaouira`.
- Intro: `<p>Three hours from Marrakech, the temperature drops ten degrees and the pace drops twenty. Essaouira is a fortified Atlantic town of blue boats, screaming gulls, and salt air — Morocco at its most laid-back.</p><p>The trade winds that once powered a spice port now power one of Africa's best kitesurfing scenes.</p>`
- Things to do:
  1. **Walk the Skala ramparts** — 18th-century sea walls lined with brass cannons and crashing Atlantic spray.
  2. **Seafood at the port** — pick your fish straight off the boat and have it grilled on the spot.
  3. **Kitesurf or windsurf** — steady wind almost year-round; schools on the beach take complete beginners.
  4. **Gnawa music nights** — the city of the Gnawa World Music Festival has live rhythms in its blood all year.
  5. **Moulay Hassan square** — the town's living room: coffee, musicians, and nowhere to be.
  6. **Sidi Kaouki beach** — a wilder stretch of sand 25 minutes south, with camels, surfers, and one great fish shack.
- Tips: Best time — `Pleasant all year; April–October is prime. The wind is constant — locals call it the city where you never sweat.` Getting there — `Comfortable Supratours/CTM buses from Marrakech take about 3 hours; there's also a small airport with a few European routes.` Budget feel — `Relaxed on the wallet too: medina guesthouses from ~€25 and the best-value seafood in Morocco.`
- Callout: `Meet travelers in Essaouira` / `Surf sessions, beach bonfires, and music nights fill the Ahmanar feed here.`
- Prevnext: `<a href="sahara.html">← Sahara &amp; Merzouga</a>` / `<a href="atlas.html">Atlas Mountains →</a>`

- [ ] **Step 4: Create `destinations/atlas.html`**

- title: `Atlas Mountains — Ahmanar`; description: `Atlas Mountains travel guide on Ahmanar: trekking Toubkal, Berber villages around Imlil, valley walks, and finding hiking partners.`
- Banner: Atlas SVG scene, aria-label "Atlas mountains illustration".
- Eyebrow: `Nature &amp; trekking`; H1: `Atlas Mountains`.
- Intro: `<p>Ninety minutes from Marrakech's traffic, the High Atlas delivers snow-capped peaks, walnut-shaded valleys, and Berber villages stacked up hillsides like they grew there. North Africa's highest mountains are astonishingly accessible.</p><p>Hiking is better with company — trail partners and guided group treks are among the most-joined activities on Ahmanar.</p>`
- Things to do:
  1. **Summit Mount Toubkal** — North Africa's highest peak (4,167m), a two-day trek with a mandatory local guide.
  2. **Valley walks from Imlil** — easy half-day trails through villages, orchards, and irrigation channels centuries old.
  3. **Tea with a Berber family** — the region's real highlight: bread, honey, walnuts, and hospitality in a village home.
  4. **Ourika Valley waterfalls** — the classic day trip: seven falls, riverside tajine restaurants, mountain air.
  5. **Mule trek to a mountain lodge** — let a mule carry the bags to a kasbah with the best sunset terrace in the Atlas.
  6. **Ouirgane &amp; the Agafay desert edge** — quieter valleys and stone-desert camps with Atlas views, no long drive needed.
- Tips: Best time — `April–June and September–October for trekking; Toubkal needs winter gear (and crampons) from December to March.` Getting there — `Shared grand taxi or private transfer from Marrakech to Imlil in about 1.5 hours — the easiest big-mountain access anywhere.` Budget feel — `Village gîtes and mountain refuges from ~€15; guided Toubkal treks from around €100 including meals.`
- Callout: `Find hiking partners` / `Toubkal groups and valley-walk meetups form on Ahmanar all season.`
- Prevnext: `<a href="essaouira.html">← Essaouira</a>` / `<a href="fes.html">Fes →</a>`

- [ ] **Step 5: Create `destinations/fes.html`**

- title: `Fes — Ahmanar`; description: `Fes travel guide on Ahmanar: the world's oldest living medina, the Chouara tanneries, ancient madrasas, artisan quarters, and local-led walks.`
- Banner: Fes SVG scene, aria-label "Fes medina illustration".
- Eyebrow: `History &amp; crafts`; H1: `Fes`.
- Intro: `<p>Fes el-Bali is the largest car-free urban area on Earth and the world's oldest living medina — 9,000 alleys where donkeys still deliver the goods and artisans work the way their great-great-grandparents did.</p><p>It's the city that rewards a local guide more than any other in Morocco, and Ahmanar's Fassi hosts are legendary for it.</p>`
- Things to do:
  1. **Get lost in Fes el-Bali** — surrender to the maze; the medina always spits you out somewhere interesting.
  2. **Chouara tanneries** — the thousand-year-old dye pits, viewed (with a sprig of mint for the smell) from the leather-shop terraces.
  3. **Al Quaraouiyine &amp; Bou Inania Madrasa** — the world's oldest university and the medina's most beautiful carved courtyard.
  4. **Artisan quarters** — watch coppersmiths, weavers, and zellige cutters at work, and buy straight from the source.
  5. **Marinid Tombs at sunset** — the hilltop ruin with the definitive panorama of the whole medina as the call to prayer rolls across it.
  6. **Fassi food tour** — b'ssara for breakfast, camel-meat burgers, pastilla, and the medina's oldest honey souk.
- Tips: Best time — `March–May and September–November; summer inside the medina's walls gets fierce.` Getting there — `Direct trains from Casablanca and Rabat, buses from Chefchaouen (~4h), plus Fes–Saïss airport with European routes.` Budget feel — `Restored riads cost less than Marrakech equivalents; a personal local guide for a day is money better spent than anywhere else in Morocco.`
- Callout: `Walk Fes with a local` / `Fassi hosts on Ahmanar share the medina they grew up in — shortcuts, workshops, and the good street food.`
- Prevnext: `<a href="atlas.html">← Atlas Mountains</a>` / `<a href="marrakech.html">Marrakech →</a>`

- [ ] **Step 6: Verify rendering (all five)**

Run the screenshot command once per page (`OUT=t7-chefchaouen` etc.). Read each PNG. Expected per page: correct banner illustration and colors, correct H1, 6 list items, tips card, callout, prev/next matching the chain above.

- [ ] **Step 7: Commit**

```bash
git add destinations/chefchaouen.html destinations/sahara.html destinations/essaouira.html destinations/atlas.html destinations/fes.html
git commit -m "feat: add remaining five destination pages

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 8: Site-wide verification

**Files:**
- Create: `tools/check_links.py`

**Interfaces:**
- Consumes: all 10 HTML pages.

- [ ] **Step 1: Write the link checker**

```python
"""Check that every internal href/src in the site resolves to a real file."""
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
pages = sorted(root.glob("*.html")) + sorted(root.glob("destinations/*.html"))
broken = []
for page in pages:
    for m in re.finditer(r'(?:href|src)="([^"]+)"', page.read_text(encoding="utf-8")):
        url = m.group(1)
        if url.startswith(("http://", "https://", "mailto:", "#")):
            continue
        path_part = url.split("#")[0]
        if not path_part:
            continue
        target = (page.parent / path_part).resolve()
        if not target.exists():
            broken.append(f"{page.relative_to(root)}: {url}")
if broken:
    print("\n".join(broken))
    print(f"BROKEN: {len(broken)}")
    sys.exit(1)
print(f"OK: checked {len(pages)} pages, all internal links resolve")
```

- [ ] **Step 2: Run it — expect failures only for known placeholders**

Run: `python3 tools/check_links.py`
Expected: `OK: checked 12 pages, all internal links resolve` (12 = 11 new pages + `index1.html`; `index1.html`'s `#`-anchor links are skipped by the `#` filter, and its `logo.png` reference resolves). If anything prints as broken, fix the referencing page and re-run until OK. Note: the `href="#"` social placeholders are intentionally skipped by the checker.

- [ ] **Step 3: Mobile spot-check**

```bash
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
for p in index community "destinations/marrakech"; do
  "$CHROME" --headless --disable-gpu --window-size=375,4500 \
    --screenshot="/private/tmp/claude-501/-Users-mac-Desktop-projects-ahmanar/83541d24-4563-4739-9e95-471d93c5baba/scratchpad/t8-mobile-$(basename $p).png" \
    "file:///Users/mac/Desktop/projects/ahmanar/$p.html" 2>/dev/null && echo "$p OK"
done
```

Read each PNG. Expected: single-column layouts, hamburger menu visible instead of nav links, no horizontal overflow, banner SVG shorter (220px rule applied).

- [ ] **Step 4: Commit**

```bash
git add tools/check_links.py
git commit -m "chore: add internal link checker

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```
