# Ahmanar Multi-Page Website — Design

**Date:** 2026-07-07
**Status:** Approved by user

## Purpose

Expand the existing single-page Ahmanar landing site (`index.html`) into a
multi-page static website that explains the app, showcases Morocco
destinations in depth, presents the community, and gives visitors a way to
get in touch. No build step, no backend — plain HTML/CSS/JS that works
opened from the folder or hosted on any static host.

## Decisions made with the user

- **Pages:** Destinations (index + 6 detail pages), Community, About/Story,
  Contact/Join.
- **Destinations depth:** overview page plus one full page each for
  Marrakech, Chefchaouen, Sahara/Merzouga, Essaouira, Atlas Mountains, Fes.
- **Contact form:** no form backend — a styled mailto button pointing at
  `mastermajidosse@gmail.com` (swap for `hello@ahmanar.app` once the domain
  exists).
- **Architecture:** plain HTML pages sharing one CSS file and one JS file.
  Nav/footer markup is duplicated per page; kept consistent by hand.

## Site map

```
index.html                    Home
about.html                    The Ahmanar story
community.html                Community
contact.html                  Contact / Join
destinations/index.html       Destinations overview
destinations/marrakech.html   Destination detail
destinations/chefchaouen.html Destination detail
destinations/sahara.html      Destination detail
destinations/essaouira.html   Destination detail
destinations/atlas.html       Destination detail
destinations/fes.html         Destination detail
css/styles.css                Shared styles (extracted from current index.html)
js/main.js                    Shared JS: mobile menu, scroll-reveal
logo.png                      Existing logo (root)
```

## Visual language

Unchanged from the approved single-page site: mostly white background,
logo blue (`#4A8FB5` family) as primary, terracotta (`#D9764A`) and sand
accents, rounded cards with soft shadows, inline SVG illustrations (no
photos), system font stack, scroll-reveal animations, sticky translucent
nav, responsive with hamburger menu under 900px.

## Page contents

### Home (`index.html`)

Trimmed version of the current page. Each section teases and links to its
full page:

- Hero (unchanged: headline, lead copy, phone mockup, CTAs).
- Three pillars (unchanged) with a "Read our story →" link to About.
- How-it-works strip (unchanged, compact).
- Destinations teaser: 3 of the 6 cards + "Explore all destinations →"
  button to `destinations/index.html`.
- Community teaser: stats row + one testimonial + "Meet the community →"
  link.
- Download CTA banner and footer (unchanged).

### About (`about.html`)

- Hero: "The story behind Ahmanar."
- Mission section: travel, meet people, enjoy Morocco — why the three
  belong in one app.
- "Why Morocco" section: the country's diversity (mountains, desert,
  coast, medinas) and hospitality culture.
- Values: community first, authentic experiences, respect for local
  culture.
- Download CTA + footer.

### Community (`community.html`)

- Hero: travelers & locals together.
- Stats row (from current page).
- Meetup types grid: tea & tajine evenings, shared taxis/road trips,
  city walks with locals, surf & hike groups.
- Expanded testimonials (the existing three plus space for more).
- "How the community stays friendly" note (profiles, ratings — app-side
  features described at marketing level).
- CTA to download + footer.

### Contact / Join (`contact.html`)

- Hero: "Say salam."
- Large mailto button → `mastermajidosse@gmail.com`.
- Social links (Instagram, TikTok — placeholder `#` until real handles).
- Short FAQ: is Ahmanar free, when does it launch, how to become a local
  host.
- Footer.

### Destinations overview (`destinations/index.html`)

- Hero: "Where will Ahmanar take you?"
- Grid of 6 destination cards (existing SVG scenes), each linking to its
  detail page.
- Footer.

### Destination detail pages (shared template, 6 instances)

- Wide SVG scene banner (existing illustration, scaled up).
- Intro paragraph.
- "Top things to do" — 4–6 items.
- Practical tips card: best time to visit, getting there, rough budget
  feel.
- "Meet travelers here" callout linking to Community.
- Prev/next destination links in a fixed order:
  Marrakech → Chefchaouen → Sahara → Essaouira → Atlas → Fes → (wraps).
- Footer.

Copy is real, accurate travel guidance written by us; user reviews and
adjusts.

## Technical notes

- All internal links relative (`../` from the destinations folder) and
  pointing at explicit files (`destinations/index.html`, not
  `destinations/`) so the site works over `file://` as well as hosted.
- Current inline CSS moves to `css/styles.css`; inline JS moves to
  `js/main.js`; both referenced from every page. New styles needed by the
  new page types (page hero, tips card, FAQ, prev/next) are added to the
  same file.
- Nav gains links: Home, About, Destinations, Community, Contact, plus
  the "Get the app" button anchoring to the home page's download section
  (`index.html#download`). Current page gets an `aria-current`/active
  style.
- `<title>` and meta description unique per page for SEO.
- No external requests anywhere (no CDN fonts/scripts); site works
  offline.

## Error handling

Static site — no runtime failure modes beyond broken links. Verification
covers link integrity (below).

## Testing / verification

- Render every page headlessly (Chrome `--headless --screenshot`) at
  desktop and ~375px mobile width; visually check layout.
- Check every internal href resolves to an existing file (quick script
  over the HTML files).
- Confirm pages work from `file://` (relative paths, no console errors).

## Out of scope (YAGNI)

- Form backend, newsletter signup, blog, CMS, i18n/Arabic-French
  versions, real photography, analytics, custom domain/deployment. All
  possible later without rework.
