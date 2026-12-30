# Harikesh Mishra Portfolio

A server-rendered software-engineer portfolio and long-form React writing site. It uses TanStack Start, React, TypeScript, Tailwind CSS v4, and a Sätteri MDX pipeline.

## Development

```bash
pnpm install
pnpm dev
```

The development server runs at `http://localhost:3000`.

```bash
pnpm build
pnpm test
```

`pnpm build` prerenders the portfolio, articles index, and every crawled article route. `pnpm test` runs the suite under `src` with the MDX transforms enabled. Vitest skips the Nitro server and ignores nested worktrees outside `src`.

## Site Configuration

Keep `site.availability` and `site.availabilityShort` in sync when updating the job status on Home and Resume. Check the pond caption, status, recruiter links and Elsewhere links at 320px and 360px with a two-digit hour.

Update `src/lib/site.ts` for the site name, contact details, production URL, social links, and resume PDF path. It supplies the shared metadata, canonical URLs, JSON-LD, sitemap, and robots values.

The homepage also serves Markdown when a client prefers `Accept: text/markdown`, with q-value-aware negotiation and `Vary: Accept`. `public/llms.txt` tells agents when to use the portfolio and where to find articles, resume evidence, the sitemap, and contact details. Unknown paths retain a real 404 status and expose the same recovery links in HTML or negotiated Markdown.

Unknown paths render `NotFound` (a 404 that opens on Mumbai's sky, where a flock writes the code, and suggests the closest real page when the path looks like a typo: `src/lib/did-you-mean.ts`) and route failures render `RouteError` (`defaultErrorComponent` in `src/router.tsx`, with a retry). Both unknown paths and unknown article slugs get the tab title "Page not found" and `noindex` (`src/lib/not-found-head.ts`). Articles show their real header and an `ArticleSkeleton` while the body loads (`PostPending` in `src/routes/articles/$slug.tsx`). Resume annotations are `marks` phrases on highlights in `src/lib/resume.ts`, checked by `resume.test.ts`.

Trust pages live at `/about`, `/contact`, and `/privacy`. Keep their identity, contact, and data-handling claims accurate when the site's ownership, forms, analytics, storage, or hosting behavior changes. The sitemap generator includes these pages alongside `/resume` and the article catalog.

About and Resume share `src/components/PortfolioSection.tsx` for labeled sections. Articles builds its directory from the topic and series metadata in `src/lib/content.ts`.

Home reads job results from `resumeExperience[].outcome` in `src/lib/resume.ts` and the six latest authored guides from `src/lib/content.ts`. The first guide shows its date and reading time.

The About page's GitHub activity graph comes from the `virtual:github-contributions` module in `vite.config.ts`. It fetches the public calendar at `github.com/users/<name>/contributions` (the name comes from `site.socials.github`) once per build, needs no token, and caches the parsed result in `node_modules/.cache/github-contributions.json` for 12 hours. Offline builds reuse a stale cache or hide the section.

`public/og.png` and `public/og-light.png` are the shared social cards. `scripts/generate-og.mjs` keeps their identity copy and terracotta accents synchronized during builds while generating article cards and the sitemap. The resume PDF uses `public/Harikesh_Mishra_Resume_<hash>.pdf`, where `<hash>` is the first eight lowercase characters of its SHA-256 digest. When the PDF changes, rename it with the new hash, update `site.resumePdfPath` and add the old path to `site.retiredResumePdfPaths` so shared links redirect to the new file; `src/lib/site.test.ts` rejects stale filenames while `site.resumePdfDownloadName` keeps the downloaded file name clean.

## Articles Pipeline

Publishing an article means adding an MDX file (`.mdx`) under `src/content/guides/`. Its filename becomes the flat `/articles/<slug>` URL. Write it as ordinary Markdown; MDX only matters when a guide places an interactive island (see below).

```yaml
---
title: "Post title"
description: "Short article summary."
category: "JavaScript"
topic: "async-and-concurrency"
order: 1
readTime: "10 min read"
date: "May 2026"
publishedAt: "2026-05-01"
---
```

- `title`, `description`, `category`, `readTime`, `date`, and `publishedAt` are required.
- Standalone posts require a `topic` ID and an `order`. Orders must be contiguous from `1` within each topic, so renumber that topic when inserting a guide. Topic definitions and their display order live in `src/lib/content.ts`.
- Series posts use `series` and `order` together instead of `topic`. Add a series definition to `src/lib/content.ts` before assigning its ID in frontmatter.
- The articles index presents a compact anchor overview, followed by learning paths and authored topic sections; it does not infer taxonomy from guide titles.
- Article detail pages use the same collection order for previous/next navigation: `order` within a series or topic.
- `src/lib/content.ts` eagerly imports only frontmatter. `getPost` renders the guide's MDX to an HTML string on the server (`src/lib/guide-render.server.tsx`), so guide prose never enters the client bundle and the article page injects it as static HTML. Article-list links prefetch article data on hover or touch, then reuse it on a direct click.

### Ponds

The Mumbai scenes choose a palette from the local calendar in `src/components/pond/pond-season.ts` when each scene starts. To preview a season, open `/?pond-season=monsoon&pond-hour=12`. Valid seasons are `winter`, `summer`, `monsoon` and `post-monsoon`. The same parameters work on the 404 sky and the bulbul preview. The inline placeholder uses the same choices before the scenes load.

The first flight starts after half a second of visible playback and repeats every 30 seconds. Preview the dragonfly at `/?pond-hour=12` or the fireflies at `/?pond-hour=23`. Scroll to the garden for a separate five-second flight at night. Monsoon rain starts at two seconds and a leaf arrives at twelve seconds. With reduced motion, press Play to start the clock. The event-loop guide and Makari Kund use their own lighting.

`src/components/pond/` holds one engine with two modes. `pond-food.ts` handles the scatter and drift of floating pellets. `pond-visitors.ts` uses elapsed playback time for the falling leaf and dragonfly, excluding warm-up and paused frames. Both water shaders share the pond floor and sky reflection in `pond-water.ts`. The home page uses `MumbaiPond` (garden mode): koi in water lit by Mumbai's sky at the current hour, through its real sunrise and sunset (`sceneHour` in `pond-daylight.ts`), which gather near the pointer, dart from a tap and then come to the food it drops. The event-loop guide uses `EventLoopPond` as an island: koi act out the task queue, microtasks and the call stack (`pond-scheduler.ts`). `pond-engine.ts` decides what each fish does and `pond-fish.ts` moves it: steering, burst-and-glide, and the head-to-tail swimming wave (`pond-fish.test.ts`). `pond-gpu.ts` renders with WebGL2: a ripple simulation for taps and wakes, the refracted floor with caustics, and the koi as shaded ribbon meshes with heads, scales and rayed fins, layered by depth. Without WebGL2, `pond-water.ts` (WebGL1 caustics) and 2D koi take over. The engine is a lazy chunk loaded after the browser is idle, pauses off-screen and in background tabs, and starts paused under reduced motion. `FooterGarden` closes every page with a strip of petals on moss (`public/footer/petals.webp`) that grows in once, then stays still until something stirs it (`footer-garden.ts`): a pointer through it lifts the loose petals, shakes fresh ones loose and moves the air, so floating petals follow it and flutter back down, while the plants sway under it (`footer-sway.ts`, `footer-sway.test.ts`); a tap puffs petals up (`footer-petals.ts`, `footer-petals.test.ts`), and now and then a breeze crosses it or a petal drifts in. The pond and the garden share WebGL helpers (`pond-gl.ts`); the ripple simulation (`pond-ripples.ts`) is the pond's alone. Add `?pond-hour=18.5` to any URL to preview another hour. No dependencies are involved.

The 404's scene is `LostSky` (scene mode `sky`): the open sky over Mumbai's rooftops at the current hour, where a flock gathers into "404", small birds by day and fireflies at night. `sky-flock.ts` is the flock's behaviour (sharp-cornered pen strokes for the numerals, sized up on narrow frames, a tight circuit round each stroke with a place on it for every bird, roaming, and a tap that scatters them; `sky-flock.test.ts`). `sky-scene.ts` draws it on one 2D canvas, so it needs no WebGL: the city, rooftops and clouds are painted into layers when the light changes, and each frame adds the flock from a sheet of wingbeat sprites, swaying palms and washing, a kite by day and tower beacons at night. The sky's colours come from the same light curve as the pond (`openSkyAt` in `pond-daylight.ts`).

A bird scene is in preview on Home with `?scene=bulbul`: `BulbulScene` (pond mode `bird`; behaviour in `bird-scene.ts`, the fragment shader in `bird-shader.ts`), a red-vented bulbul in silhouette on a peepal bough, lit from behind by the hour in Mumbai. One fragment shader draws it all from signed distances: a long-lens blur of far trees with bokeh, the sun or moon, clouds, god rays and dust motes, the bough (a main branch, a forking limb, curved twigs and stubs, grown once from a seed in `growFoliage`), hanging peepal leaves that twist in 3D and glow through, and the bird, whose body is a traced contour (`bodyContour`) with the head, crest, beak and tail laid over it. JavaScript runs the bird's behaviour and the branch's springs, and `bird-song.ts` synthesizes its call with Web Audio when a reader taps it. It is the scene on the 404 page. Home keeps the koi pond; `HomeScene` swaps in the bulbul after hydration when the URL has `?scene=bulbul`. `?pond-hour=` previews other hours in both.

A second scene is built but not on any page: `KundPond`, Makari Kund at Bijethua from Harikesh's own photo (`public/kund/`, EXIF stripped, with a sky matte pulled by colour unmixing and masks for leaves and sway). `kund-bake.ts` matches a 3D model of the tank to the photo and bakes depth, normals, reflection lookups and sun shadows; `kund-scene.ts` uses them to recompute the water's reflections, rake low sun across the steps, light the stone with lamps and diyas at night, and drift the camera with true parallax, with the light following the sun at Bijethua (`homeHour` and `sunTimes` in `pond-daylight.ts`). `Pond` accepts a `still` photo for it, shown at once and kept as the fallback. To use it, render `<KundPond />` in place of `<MumbaiPond />`.

### Interactive islands

A guide can place an interactive component in its prose, such as `<TimerOrderDemo />` in the event-loop guide. Islands keep the article fast: the prose stays a static HTML string that React never manages, and each island hydrates as its own small React root.

1. Write the component in `src/components/demos/`. It must stand alone: no router context, no children.
2. Register it in `src/content/islands.ts` with a lazy loader, so guides that do not use it never download its code.
3. Place it in the guide as a JSX tag, for example `<TimerOrderDemo />`. Props must be plain JSON data (strings, numbers, booleans, arrays, objects); the build fails on functions or children.

On the server, `renderGuideHtml` renders the prose with `renderToStaticMarkup`, then renders each island with `renderToString` inside a `data-island` wrapper that carries its props. In the browser, `useGuideIslands` waits until an island is about one screen from the viewport, then lazy-loads it and calls `hydrateRoot` on its wrapper, so a figure far down a guide never competes with the article on a slow connection. Using an unregistered component in a guide fails the build.

### Marks and margin notes

Guides can annotate their own prose without islands:

- `<Mark kind="circle">every time</Mark>` circles words, `kind="marker"` highlights them and `kind="underline"` underlines them. Add `wraps` to a long phrase so each line gets its own stroke.
- `<MarginNote note="a short aside">`, then a blank line, the passage, a blank line and `</MarginNote>`, puts a handwritten note beside a passage, joined by a pen bracket.

They render to static HTML with the prose, and `useGuideSketches` draws them as they scroll in. The strokes are a port of Rough Notation (`src/lib/rough-annotation.ts`), tested against the library's own output, with Benji Taylor's settings (DESIGN.md, "Sketch marks"). A margin note's text is new prose, so it follows the guide style rules like any other sentence.

Two checks keep annotations honest. `src/lib/guide-annotations.test.ts` renders every guide and enforces the house rules: marks only in running text (never in headings, code, tables or links), circles of at most three words, notes of 2–12 words with no semicolons or dashes that wrap paragraphs only, and a density cap per 1,000 words. `node scripts/check-annotations-preserve-prose.mjs` strips the tags and confirms each guide's prose is byte for byte what it is on main. `pnpm check:prose` ignores the tags, so marks never change a guide's sentence or word counts.

MDX is stricter than Markdown: a bare `<` or `{` in prose is parsed as JSX or a JavaScript expression. Keep code, tags, and braces inside backticks or fenced blocks.

Sätteri handles GFM, frontmatter, heading IDs, and Expressive Code. H2–H4 headings receive stable IDs for in-article table-of-contents links; fenced blocks use GitHub light/dark syntax themes and include a copy control. Images from `public/diagrams/` are enhanced after hydration into keyboard-accessible `Open full diagram` controls. They open a full-canvas native dialog that keeps the sketch on its white teaching surface. At `xl` and above, a desktop table of contents adapted from Rare UI's Hook Sidebar sits in the right gutter, 2rem from the text column and clear of the header: "On this page", then every `##` section title (13px, Muted, two lines at most, Strong when active). A terracotta dashed rail runs from the top of the list down to the section being read and turns into it with a small rounded hook; while the pointer or keyboard focus rests on another row, a faint dashed rail previews the way there. Both rails travel on Rare's spring (stiffness 420, damping 34, mass 0.7, `tocHookSpring`) and fade in 200ms; reduced motion moves them instantly. A list taller than the window scrolls on its own with edge fades and keeps the active row in view. Below `xl`, a content-measured text pill stays near 32px tall within the viewport and has a separate invisible 44px trigger target. The same surface expands upward into a content-measured `w-max` squircle menu capped by the viewport and `min(64dvh, 520px)`. The menu uses a 26px open radius, a 98% no-blur surface that preserves Rare's visual separation, the Rare 60%-border token, neutral 30px active rows, a transparent outside layer, and source-like surface, label, and row timing. Long lists cap their stagger at 0.4s. Both views push shareable hash entries, support back/forward section traversal, restore the pre-section scroll position when returning to the hashless entry, and preserve reduced-motion behavior. The adapted component licenses are recorded in `THIRD_PARTY_NOTICES.md`.

## Theme and Accessibility

The visual system lives in `src/styles.css`. It uses true greyscale semantic neutrals mapped into Tailwind v4, with terracotta reserved for focus, selection, and reading progress. Inter (optical sizing, 400–600, true italics) sets all interface text and prose, JetBrains Mono handles code, and explicit `data-theme="light"` and `data-theme="dark"` values are set before paint and persisted in local storage. The reading scale distinguishes high-contrast prose, semibold headings, and quieter metadata without relying on synthetic font weights.

The build-time guide presentation plugin renders recognized introductory context as an aside and exercise instructions under `### Try it` as grouped prose. Both retain italics without quotation bars or generated quotes. Actual quotations retain semantic blockquote markup and italics, but no article blockquote displays a left border. Horizontal rules immediately before chapter headings are omitted, while unrelated thematic breaks remain. Promote structural labels explicitly in Markdown rather than inferring headings from bold text; preserve wording and existing anchors.

For console output, add `role="output"` to a `text` fence; for ASCII diagrams, use `role="diagram"`. Expressive Code supplies the native Output or Diagram title while preserving copy controls and theme selection. Explicit `title` and `frame` metadata take precedence. Unmarked fences remain unchanged; `text` alone does not imply output.

Markdown tables compile into focusable horizontal scroll regions with column-header scope and authored alignment preserved. Standalone images compile into figures. An optional Markdown image title supplies the visible caption, for example `![Alternative text](/diagrams/example.png "Caption text")`; captions are never inferred from alt text. Local public PNG dimensions are read at build time. Remote and unsupported formats keep their authored attributes, and existing diagram expansion remains available.

Three guides embed an interactive event-loop figure (`EventLoopFigure`, examples in `src/components/event-loop/examples.ts`) that runs the guide's own code through a small, tested simulator (`src/lib/event-loop-sim.ts`) with play, step forward and back, speed and add-work controls. Every text diagram in the guides is drawn as a `GuideFigure` island (`src/components/guide-figures/`), most of them stepped with captions, and each React guide's roadmap is a `GuideSpine` whose section numbers jump to their headings. The React guides add tree, timeline, keyed-list, bits and structure figures at their hardest sections. Figures pause when scrolled away and only animate while playing. On phones they switch to portrait layouts with reading-size text, a compact centred row of controls, and tap-to-step, and the contents pill hides while you read down. The closures guide's figure compares its `var` and `let` loops with a toggle and a bindings panel that shows which scope each callback closes over. Press "/" (or Ctrl/⌘ K) anywhere to open the command palette, which searches pages, a few actions and every guide; the header's search button (from `sm`), the phone dock's Search and the footer's Search button open it on touch. Phones have no header links: a bottom dock (`src/components/SiteDock.tsx`) with Search and a menu of the site's pages is their navigation, shown from the top of the page and stepping aside while the reader scrolls down, on every page except articles, where the table-of-contents sheet ends with the same page links and a search button. The dock and the contents pill share their hide-and-return rules (`src/lib/use-dock-tuck.ts`). Home puts Resume, Email, GitHub and LinkedIn links directly under the availability line. The site retains a skip link, visible keyboard focus treatment, reduced-motion handling, `overflow-x: clip` on the body, and responsive single-column reading layouts. On phones it has no tap-highlight flash or landscape text inflation, controls use `touch-action: manipulation`, hover styles are gated to fine pointers so taps never stick, figure controls answer on press for every pointer and do not select their labels, short pages use `svh`, and the status bar colour follows the site's own theme toggle. First loads and article destinations use a short transform/opacity entrance timeline, while Home, Resume, and Articles destinations swap without a zero-opacity frame; article navigation morphs the persistent avatar and theme toggle between identity and breadcrumb headers. The Home and Articles heroes share the same font-aware editorial line reveal and own their routes' only entrance choreography. On Home the cascade continues through each section heading and row, with delays capped at 600ms. The Articles browse map, topic sections, and rows remain stationary; on desktop pointer devices, list rows show a soft hover surface without translation. Article heroes retain their one-time editorial entrance, while article prose, headings, code, figures, lists, tables, blockquotes, and previous/next links remain stationary during reading. Desktop and mobile TOC rows omit vertical active-section markers while retaining active colors and semantic state. The mobile TOC keeps a separate invisible 44px trigger target, traps focus, makes the background inert, locks scrolling, accounts for safe areas, supports Escape, optional bounded drag dismissal, focus return, and reduced motion. The article top progress line appears only in browsers with CSS scroll-driven animation support and is omitted when reduced motion is requested.

New route navigation starts at the top, while browser back and forward traversal restores the cached scroll position before the entering page becomes visible. The positions are written to `sessionStorage` when the page hides (`src/lib/scroll-positions.ts`), so Back still lands in the same place after a reload or after a phone discards the tab in the background. A reload keeps the reader's position even when a table-of-contents hash is still in the URL; only a fresh visit to a `#section` link jumps to the heading. Same-route hash traversal bypasses route animation and settles headings to their 2rem scroll margin, instantly when reduced motion is requested.

## Project Docs

- `PRODUCT.md` defines product positioning, audience, and content priorities.
- `DESIGN.md` documents the active visual system.
- `.impeccable/design.json` is the machine-readable design-system sidecar.
- `AGENTS.md` records repository conventions for coding agents alongside TanStack Intent guidance.
