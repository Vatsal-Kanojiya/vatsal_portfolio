# CLAUDE.md

Personal portfolio of Vatsal Kanojiya, a Python backend engineer (Django, Frappe/ERPNext). The audience is recruiters and engineering managers. The site has to read as professional by default, with personality available on request.

## Commands

```bash
nvm use            # Node 24 (.nvmrc). The system default Node 18 is too old for Astro 7.
npm install
npm run dev        # http://localhost:4321
npm run build      # must pass before every commit
npm test           # Playwright e2e on the built site (build first): views, 390px layout, axe a11y, CSP
```

`tests/` holds the e2e suite (`tests/serve.mjs` serves `dist/` like production, with a real 404). CI runs `astro check`, the build and the tests on every PR. When you add a view, add it to `VIEWS` in `tests/helpers.ts`; the a11y, layout and CSP checks then cover it automatically.

## Stack

Astro 7 (static output) + Tailwind CSS v4 (`@tailwindcss/vite`). No client framework: interactivity is small inline `<script>`s, and the journey line (`JourneyTrack.astro`) is a CSS scroll-driven animation with a tiny JS fallback. CSS is inlined into each page (`build.inlineStylesheets`). Fonts come from `@fontsource-variable/*` (plus `dseg` for the Display view). Cross-page transitions use native CSS `@view-transition`. Switchable views are described under **Views** below. 

## Layout

- `src/data/profile.json`: name, headline, stats, skills, the "How I work" steps, links
- `src/content/{journey,experience,projects}/*.md`: one file per entry. The schema is in `src/content.config.ts`. `hidden: true` hides an entry.
  - Projects with `kind: showcase` are the flagship cards; `kind: more` sit in the collapsible "More client work" block. Both get a page at `/projects/<file-name>/`. `kind: early` (2023 work) is currently hidden.
  - `cases`: hard problems told as problem → constraint → decision → result, at `/projects/<file-name>/#<case id>`. `home: <n>` plus `short` lists a case in the home page's "Hard problems" section (`Problems.astro`).
  - `repo` only for repositories the public can open; otherwise `sourceNote`.
  - Card fields: `statusLabel` (free-text status pill), `points` (2–3 highlights, written mechanism → rule → failure prevented), `note` (one honest line, e.g. how it was built).
- `src/components/`: one component per home-page section. `src/pages/projects/[slug].astro` is the project page. `src/pages/forward-deployed.astro` regroups the same facts for forward deployed / solutions roles.
- `src/styles/global.css`: **design tokens**. Colours are CSS variables on `:root` and `[data-theme="dark"]`, mapped to Tailwind via `@theme inline` (`bg-bg`, `text-ink`, `text-muted`, `border-line`, `text-accent`, `bg-band`, …). Always use tokens, never hard-coded colours, so themes and views keep working.
- `src/layouts/Base.astro`: sets the theme before paint (localStorage `theme`, else the system preference), adds the `js` class, and runs the `[data-reveal]` scroll-reveal observer.
- `docs/ROADMAP.md`: what's next and the parked ideas. **Read it before starting feature work.**
- `tools/handfont/`: a parked experiment (custom handwriting font). Don't use it for the site.

## Content rules

- No client names. Describe client work in anonymised form ("a pan-India vending ERP").
- No phone number anywhere on the site.
- Facts come from Vatsal's résumé, his repos or him. Don't invent achievements, numbers or story details. If something is missing, leave a clear TODO and ask.
- Write feature descriptions in plain user terms. Keep technical depth to a short "under the hood" section.

- Email links sit between `<!--email_off-->` comments, or Cloudflare hides the address from readers without JavaScript.

## Views (switchable looks over the same content)

Built: **Editorial** (default), **Paper** (handwritten notebook), **Terminal** (green screen) and **Display** (segment displays). See `docs/ROADMAP.md` for the original ideas.

- **Editorial** is the default and must stay unchanged for anyone who doesn't switch.
- `src/lib/views.ts` is the registry (id, label, hint, preview font, fonts to fetch, preload, optional `secret` word that switches to the view when typed).
- `Base.astro` sets `data-view` on `<html>` before paint: `?view=` first (and remembers it), then localStorage `view`, else the default. Every storage access is in try/catch. It also generates the `data-only` rules from the registry.
- `src/styles/views/<id>.css` overrides the tokens under `:root[data-view="<id>"]` and `:root[data-view="<id>"][data-theme="dark"]`, including fonts (`--ff-sans`, `--ff-display`, `--ff-mono`, `--ff-code`) and `--grain`. Tailwind's `font-*` utilities read these.
- `ViewSwitch.astro` (in the nav) lists the registry.
- `data-only="<id>"` shows an element only in that view (e.g. the flow-field canvas is `editorial`, `PaperSketch` and `Scribble` are `paper`, `CodeRain` is `terminal`, `DisplayClock` is `display`). `data-hide="<id> …"` hides an element in those views.
- View-agnostic hook classes in components, styled per view: `ui-card`, `ui-pill`, `ui-btn`, `ui-index`, `ui-dot`, `ui-tape`, `ui-photo`, `doodle-underline`. Editorial doesn't style them.

**Adding a view:** add an entry to `views.ts`, add `src/styles/views/<id>.css` and import it in `global.css`, add any hero decoration as a `data-only="<id>"` component. JS animations should pause when their view isn't showing (see the flow-field script in `Hero.astro`).

**Paper specifics** (all in `src/styles/views/paper.css` unless noted):
- Caveat for text and headings, Reenie Beanie for short margin scribbles only. Body uses `font-size-adjust` so Caveat matches Editorial's x-height.
- Page pattern is one token, `--page`: `--pattern-dots` (current), `--pattern-ruled`, `--pattern-grid` or `--pattern-plain`.
- Margin-note wording is in `profile.json` → `paper.notes`. The hero sketch is `PaperSketch.astro`.
- Dark theme = black paper with gel-pen inks. The band (`bg-band`) becomes kraft paper.

**Terminal specifics** (`src/styles/views/terminal.css`):
- VT323 for headings (one weight, sized up with `font-size-adjust`), JetBrains Mono for text. All corners square.
- Dark = green screen with glow and scanlines; light = green-bar line-printer paper. Scanlines are one token, `--scanlines`.
- Hero: `CodeRain.astro` (columns spell real stack tokens), a `whoami` prompt and a blinking cursor. Section eyebrows become `$ cat <section>.md` (`SectionHead.astro`). Tags render as `[tag]`.
- Typing `matrix` anywhere switches to it.

**Display specifics** (`src/styles/views/display.css`):
- DSEG14 for `h1`, `h2` and `.font-display` headings (uppercase), DSEG7 for the clock and section numbers. Body text and sentences set in the display font (hero headline, taglines) stay Inter.
- Numbers (`.ui-num`) use a numerals-only cut of DSEG7, so letters like the "s" in "5s" stay in the text font (on segments, S and 5 look the same).
- Ghost segments: put `data-ghost={ghost(text, 7 | 14)}` (from `src/lib/site.ts`) on an element. Use it on numbers only; on per-letter animated text it drifts out of line.
- Light = calculator LCD, dark = amber LED train board with a faint dot-matrix page. The band becomes a VFD panel. Stats (`.ui-readout`) become LCD readouts.
- Hero: `DisplayClock.astro`, a live IST clock that ticks only while the view shows.

Guardrails for every view:
- Readable contrast in light and dark (WCAG AA for text).
- Display or handwriting fonts must not make paragraphs hard to read.
- Respect `prefers-reduced-motion`.
- No horizontal scroll at 390px width.
- Check desktop + mobile, light + dark, before calling it done.

## Git

Other Claude Code sessions work on this repo in parallel. `git pull` before starting, then commit **and push** each finished, build-passing step so everyone sees the current state. Vatsal wants intermediate commits too: don't wait for a feature to be complete, commit and push every working milestone along the way (build passing), so no development is lost if a session ends. Small, focused commits with descriptive messages. Never commit `tools/handfont/scans/` or `out/` (they hold raw handwriting and are git-ignored).

## Agent skills

Refine before building: `/grill-me` (or `/grill-with-docs`) → `/to-spec` → `/to-tickets` → build. `/prototype` for design questions; `/review-spec-standards` before merging, on top of `npm run build`; `/retro` after a piece of work. Specs and tickets live in `.scratch/` (see `docs/agents/issue-tracker.md`); terms in `GLOSSARY.md`; decisions in `docs/DECISIONS.md`.
