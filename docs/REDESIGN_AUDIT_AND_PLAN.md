# SOLID DANCE SCHOOL — Technical Audit & Implementation Plan
### Concept: BREAK THE ORDINARY. MOVE YOUR WAY.
*Prepared before any code changes, per brief §1 and §10.*

## A. Technical audit (verified from source, 2026-12-09)

### Architecture
- **No framework, no build step.** Vanilla HTML/CSS/JS, deployed as static files (Vercel `cleanUrls`, also Netlify config present). `package.json` only starts `server.js` (Node ≥22) — an operations/admin server, not a site builder.
- **Two parallel site systems (key finding):**
  1. **Root `index.html` (84 KB, self-contained):** inline CSS (~1,700 lines) + a single inline engine script holding `CONFIG` (styles, teachers, schedule, contacts), an admin/localStorage sync, renderers, motion (custom cursor, curtain, pinned horizontal community scroll, scrub manifesto, count-ups, magnetic buttons) and the registration handler (Supabase `window.solidCloud` with localStorage fallback).
  2. **Internal pages** (`cours`, `professeurs`, `horaires-tarifs`, `evenements`, `nouvelles`, `videos`, `galerie`, `la-salle`, `contact`): thin shells (1–5 KB) rendered at runtime by `js/main.js` (48 KB) + Supabase (`js/supabase.js`, CDN supabase-js@2), styled by shared CSS and animated by `js/uploaded-motion.js` (21 KB: cursor, lime curtain transitions, magnetic buttons, parallax, grain, reduced-motion check). Each route exists twice: `x.html` and `x/index.html`.
- **Admin:** full back-office under `/admin/*` (dashboard, registrations, leads, students, payments, packs/pricing, classes, schedules, teachers, events, news, videos, gallery, hero CMS, pages, settings) driven by `js/admin.js` + `js/ops.js` (68 KB) + `server.js` / `api/`. **Out of redesign scope — must not break.**
- **Routing:** multi-page (MPA), not an SPA. "Page transitions" therefore = the existing lime-curtain pattern in `uploaded-motion.js` + homepage curtain, hardened (no white flash = dark `background` on `<html>` from first paint).

### CSS debt (key finding)
- **8 layered stylesheets, ~306 KB total:** `main.css` 10 KB, `editorial-v2.css` 10 KB, `redesign-system.css` 13 KB, `refresh.css` 4 KB, `solid-2026.css` 33 KB, `art-direction.css` 41 KB, `uploaded-direction.css` 90 KB, `refined.css` 105 KB. Successive redesigns were stacked, not replaced — this is the main quality/performance problem.
- Homepage does not use them (own inline CSS); internal pages load 3 of them per page.

### Assets (key finding)
- **No real photography and no video exist in the repo.** All imagery is 1 KB generated SVG illustration placeholders (`assets/images/{hero,school,styles,teachers,community}/*.svg`), plus two logo PNGs. A cinematic video hero therefore requires either a supplied video or a designed motion/SVG treatment — **we will not fabricate "photography"**. Hero CMS (`/admin/hero`) already supports image/video URLs at runtime, so real media can be dropped in later without code changes.
- Custom fonts on homepage: local `CY Grotesk STD` woff2 + Archivo (Google). Internal pages use the uploaded-direction stack.

### Functionality that MUST be preserved
- Registration form → Supabase with localStorage fallback; admin leads/registrations sync (`solidData`).
- Admin hero CMS overrides (image/video/headline/CTA) on the homepage.
- FR (default) / EN / AR translations + RTL (`js/main.js` dictionaries, 63 keys each for FR/AR; homepage is currently English-only — a gap vs the brief).
- Dynamic renderers: styles list, teachers grid, schedule day-tabs, contact details, course filters (age-based), gallery lightbox, video embeds.
- Supabase-backed public content on internal pages; Google Sheets registration script (`api/google-apps-script.gs`).
- All routes in `manus-routes.json` (10 public, 17 admin).

### Verified content (from `CONFIG` / `main.js` — the only facts we will use)
- Sfax, Tunisia — Route de Gremda km 2.5 · +216 55 939 535 / +216 93 939 526 · tarakbouzid@gmail.com · Instagram @solide_dance.
- 8 styles: Hip Hop, House, Breaking, Contemporary, Jazz, K-pop, Afro, Heels (with real descriptions).
- 5 teachers: Tarak Bouzid, Maya Chen, Yassine Ben Amor, Selma Dridi, Karim Jemal (styles + quotes in CONFIG).
- Weekly schedule Mon–Sat in CONFIG (Sun = rest/open floor). **No prices exist in the homepage CONFIG** — pricing lives in admin packs / `main.js`; the timetable section will show schedule only, and pricing only where the existing data provides it. No invented stats, prices, events.

### Gaps / broken or unfinished
- Homepage has **no i18n** (internal pages do) and no GSAP anywhere (0 references) — all motion is hand-rolled rAF/vanilla.
- Two design languages already diverge (homepage vs internal pages); 8 CSS layers make internal pages fragile.
- Canonical URLs still point to `soliddanceschool.netlify.app` while production is on Vercel.
- Placeholders noted in README (`[ADDRESS]` etc.) are superseded by real CONFIG data on the homepage but may persist in `main.js` fallbacks.

## B. Implementation plan (brief §10 order)

1. **Audit** — this document.
2. **Design tokens & typography** — new single system: Obsidian `#080808`, Electric lime `#C5FF35`, Bone `#F5F3ED`, Concrete `#777777`; Syne ExtraBold (display), DM Sans (body), IBM Plex Mono (labels). One new CSS foundation for the homepage; internal pages keep working CSS until step 5 replaces layers progressively (no big-bang on admin).
3. **Homepage redesign** — new `index.html`: cinematic intro (animated SOLID wordmark + lime line), full-screen hero (media frame w/ CMS-compatible `.hero-visual`, oversized cropped Syne type, registration CTA), philosophy, experimental styles gallery (list + floating preview, preserved), instructors, studio, interactive timetable (preserved day-tabs engine), community horizontal scroll (preserved), final registration CTA (form + all engine hooks preserved verbatim — engine script carried over unchanged, verified hook-by-hook).
4. **Global motion system — SOLID MOTION LANGUAGE:** GSAP + ScrollTrigger via CDN (progressive enhancement: site fully works if CDN fails), one easing/timing scale, masked line reveals, pinned sections, parallax, section progress indicator, lime page-curtain, custom cursor (desktop only), `prefers-reduced-motion` disables the system. Existing homepage rAF effects that duplicate GSAP are retired in favour of the single system.
5. **Internal pages** — re-skin the shared CSS layer to the same tokens/type so all public routes match; keep `main.js` renderers and `uploaded-motion.js` contracts (class hooks) intact; admin untouched.
6. **Responsive** — desktop full experience; tablet simplified; mobile: dedicated nav, no cursor, lightweight transitions, optimised type scale.
7. **Verified content** — French default copy rewritten in the brief's tone using only §A verified facts; EN/AR via the existing dictionary pattern extended to the homepage.
8. **Testing** — every public route + registration submit + admin login reachability + language switch/RTL + reduced-motion, checked on the Vercel preview deployment.
9. **Performance** — CSS consolidation (target: one homepage stylesheet, internal layers pruned), transform/opacity-only animation, lazy media, font `display=swap`.
10. **Production** — only after approval: merge PR → Vercel production.

**Branch strategy:** new branch `redesign/break-the-ordinary` from `main`; the rejected `redesign/bold-colorful` PR #2 stays unmerged and will be closed. Nothing touches production without explicit approval.
