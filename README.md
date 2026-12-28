# Biology Lab

A complete static Astro website for interactive biology. All calculations run in the browser; there are no API keys, accounts, databases, or paid model calls. It is the biology sibling of [Geometry Lab](https://geometrylab.net) and shares its page patterns and SEO structure, with a visual design of its own.

## Tools

- Punnett square calculator: monohybrid, dihybrid, and ABO/Rh blood-type crosses with color-coded grids, genotype and phenotype ratios, and worked steps. A compact version lives on the homepage.
- DNA to mRNA converter (`/dna-transcription-translation/`): accepts a coding strand, a template strand written either way, or an mRNA, then shows coding strand → template strand → mRNA → tRNA anticodons → codons → amino acids, with reading frames, start-codon option, GC content, melting temperature, reverse complement, a full 64-codon genetic code chart, a step-by-step transcription guide, and worked exam questions. Every codon in the amino acid chain carries its tRNA anticodon, written 3′→5′ under the codon or 5′→3′ (a toggle); stop codons show “no tRNA”. A second mode, DNA replication, returns the complementary strand of a DNA strand written either way, with every 5′ and 3′ end labeled, both daughter molecules, and the A–T pairs, G–C pairs and hydrogen bonds; with an mRNA as input it shows reverse transcription into the DNA template and coding strands. Example links can open that mode with `&mode=replicate`.
- Codon chart (`/codon-chart/`): the genetic code table with a codon / amino-acid lookup that highlights matching cells, an amino acid → codons table, start and stop codons, and worked examples.
- Population growth calculator: opens with the population doubling formula P = P₀ × 2^(t/T), a worked “a city doubles its size every 41 years” example and a three-field doubling calculator, all prerendered (`doublingSolution` in `src/lib/population.mjs`); then exponential and logistic models with a live graph, doubling time, growth rate, and carrying-capacity milestones, plus an embedded word-problem solver (years to reach a target at a % rate, population after t, doubling time and the rule of 70, doubling every Td, growth rate from two counts) and eight worked word problems.
- Hardy–Weinberg calculator: allele and genotype frequencies from p, q², or observed counts, with a chi-square equilibrium test.
- Nine additional explorers: cell size (surface-area-to-volume), enzyme kinetics (Michaelis–Menten with inhibitors), dilutions (C₁V₁ = C₂V₂ and serial dilutions), magnification and scale bars, water potential and osmosis, bacterial growth and doubling time, energy pyramids and the 10% rule, chi-square tests for genetic ratios, and a predator–prey (Lotka–Volterra) simulator.
- Cell atlas: an interactive animal/plant cell diagram, a 17-structure organelle function chart (animal vs plant, membranes), and eight organelle guides, each with structure, functions, a worked example, a common misconception, related organelles, and FAQs.
- 3D cell (`/cells/3d/`): an explodable Three.js model of an animal and a plant cell, generated procedurally in the browser (no downloaded models or textures). Drag or use the arrow keys to turn it, slide Explode to pull the organelles apart with labels and leader lines, switch on Cutaway to look inside, and tap a structure (or pick it from the list beside the model) for its atlas facts. Links such as `?cell=plant&focus=nucleus&explode=0.6` restore a view, and every organelle page links to its 3D counterpart. Three.js loads only on this page, through a dynamic import when the viewer nears the screen (or on a Load button with Data Saver on); until then, and wherever WebGL is unavailable, the 2D `CellDiagram` is shown instead. Every fact comes from `organelles.mjs`; structures without an atlas page (nucleolus, centrioles, cytoplasm, cell wall, central vacuole) are documented in `src/lib/cell3d.mjs`.
- Label the cell quiz (`/cells/label-the-cell/`): the atlas’s animal cell (8 structures) and plant cell (9) drawn with numbered pointers, each a leader line that ends on the structure. Students name each one from a word bank or by typing (alternative names such as “mitochondria” or “plasma membrane” count, and a one- or two-letter spelling slip gets a second try), get the right name and its function straight away, and finish with a score, a fully labeled diagram, and a retry of the ones they missed. A third mode, function match, asks which part of the cell does each of the 17 jobs in the organelle chart. Every answer links to its organelle page, or to the chart row when it has no page. *Print as a worksheet* prints the numbered diagram with answer lines and the word bank (the answer key after *Show answers*), and the page also carries both labeled diagrams as collapsed answer keys that work without JavaScript. The drawing is shared with the atlas (`src/lib/cell-diagram.mjs`), the questions come from `organelles.mjs` (`src/lib/label-quiz.mjs`), and answer checking and scoring live in `src/lib/label-quiz-score.mjs`. It has no classroom activity of its own: like the 3D cell, its heading row offers the cell atlas activity.
- Sixteen concept notes with a key equation, explanation, worked example, and pitfall, plus three guided learning paths.
- Practice studio: eight-question rounds drawn from 100 questions across cells, genetics, molecular biology, ecology, and physiology, with explanations, mistake review, focused retries, and device-local best scores.
- Worksheet builder with 8, 12, or 20 questions and an optional answer key.
- Printable diagrams: animal and plant cells to label, Punnett square grids, and a pedigree chart, with answer keys, SVG download, and print/PDF.
- Classroom kit: a teacher hub at `/teachers/` and twelve printable one-page student activities, at `/tools/<slug>/activity/` for explorers, `/<calculator>/activity/` for the five top-level calculators and the codon chart, and `/cells/activity/` for the cell atlas. Each has a goal, grade band, time, steps that use the tool's own presets, a results table, and 5–7 questions. Activity pages are `noindex, follow` and left out of the sitemap: they are blank worksheets that share much of their wording with each other, and the tool page is the one that should rank (`src/lib/indexing.mjs` holds the rule; the layout and the sitemap both read it). Teacher answer keys live at `/teachers/answers/<id>/` (noindex, out of the sitemap, no ads, linked only from the hub). Activity content is in `src/lib/activities.mjs`: answer-key tables are the tools' own readouts, and `tests/activities.test.mjs` checks every number printed in a question or answer against the calculation modules and every preset a step names against the tool. NGSS connections are listed only where an activity clearly fits.
- Share to Google Classroom links (`src/components/ClassroomShare.astro`) on tools, calculators, the cell atlas, lessons, activities, and the teacher hub, in the same row as each tool's heading (`ToolHead.astro`), next to the link that prints the tool's activity. They are plain links to `classroom.google.com/share?url=…` with `?classroom=1` added to the shared URL; canonical tags stay clean.
- Searchable catalog of every tool and collection, and prerendered FAQs (with FAQPage structured data) on the homepage, every calculator, the codon chart, the cell atlas, every organelle page, the 3D cell, the label-the-cell quiz, and the printables page. Tool, organelle, lesson, and flagship pages also emit BreadcrumbList structured data.

## Development

Requires Node.js 22 LTS or newer.

```sh
npm ci
npm run dev
npm test
npm run build
npm run check   # build, then every test including the built-site checks
npm run preview
```

`tests/site.test.mjs` checks the built `dist/` (it is skipped until a build exists): the sitemap lists exactly the indexable pages, robots tags follow `src/lib/indexing.mjs`, canonicals are self-referencing, internal links resolve with trailing slashes and nothing uses `http://`, every indexable page is within two clicks of the home page, the hubs link every child, tools link their sibling tools (`src/lib/related.mjs`), and titles (≤ 60 characters) and descriptions (110–160) fit search snippets.

The production output is `dist/`. JavaScript is delivered only for interactive components; lessons, FAQs, the codon chart, and the cell atlas remain readable without it. Tests cover genetics ratios, Hardy–Weinberg and chi-square values, the genetic code, growth models, every explorer's modes and presets, the label-the-cell quiz (one pointer per structure, functions that match the organelle chart, answer checking and scoring), the practice bank, and cross-module link integrity.

## Configuration

`src/lib/site.mjs` holds the site-wide settings:

- `url`: the canonical production domain. The production domain is `https://thebiologylab.org`; canonical links, Open Graph URLs, robots.txt, and the sitemap use it. Keep the `biology` entry in `src/lib/learning-apps.mjs` in sync when changing domains.
- `analyticsId`: the Google Analytics 4 measurement ID (currently `G-90EH9Q7K6T`). The layout renders Google's gtag snippet on every page; when it is empty, no analytics script is rendered at all. The 3D cell also sends `cell3d_open` (the model loaded), `cell3d_focus` (structure id, debounced), and `cell3d_explode` (explode amount, debounced), with nothing personal.
- `contactEmail`: shown in the footer and on the About page.

### Ads

Biology Lab shows no ads. `src/lib/ads.mjs` holds no unit keys, so `src/components/AdSlot.astro` renders nothing: no markup, no script, and no request to an ad network. Adsterra was removed in November 2026 because its filters do not block dating and fake-alert ads, which are not acceptable on a site used in classrooms.

The switch is kept so ads could return with a network that is safe for schools. The `<AdSlot>` placements stay in the pages, and `AdUnit.astro` (the unit and its loader) and `AdFree.astro` (no ads for visitors from Google Classroom, Canvas or Schoology) only run when keys are set. The privacy, about and teacher pages say the site has no ads, so restore their advertising sections before setting keys; `tests/ads.test.mjs` fails as a reminder.

Cookie consent: `src/components/ConsentDefaults.astro` runs in `<head>` before the Google tag. It sets Google Consent Mode v2 defaults — analytics and ad storage are denied by default in the EEA, the UK and Switzerland and granted elsewhere — and restores a saved choice (`cookieConsent` in localStorage, kept 180 days). Visitors whose time zone is in Europe see `src/components/ConsentBanner.astro`, a small non-blocking banner with equally weighted Accept and Reject buttons. Until they accept, Google Analytics runs without cookies; Reject keeps it cookie-free. *Cookie settings* in the footer reopens the banner. `/privacy/` explains analytics to visitors and says there are no ads.

## Deploy to Cloudflare Workers (Git integration)

This is a static Astro site. The root `wrangler.jsonc` tells Workers to upload `dist/`; it does not need a Worker script or an Astro server adapter. HTML routes use trailing slashes to match Astro's canonical URLs, and missing pages use the generated `404.html`.

Configure the connected Worker with:

- Root directory: repository root (`/`).
- Build command: `npm run build`.
- Deploy command: `npx wrangler deploy`.
- Non-production branch deploy command: `npx wrangler versions upload`.
- Node.js version: 22 (`NODE_VERSION=22`; also specified in `.nvmrc`).

The configured Worker name is `biology-lab`. If the existing Worker in Cloudflare has a different name, update `name` in `wrangler.jsonc` to match it. Use the branch containing this configuration for preview builds, then merge it into the configured production branch.

To validate the deployment configuration locally without uploading:

```sh
npm ci
npm run build
npx wrangler deploy --dry-run
```

Both deployment commands read the assets directory from the same configuration. Build first so `dist/` exists. Retrying an old commit without this file will still fail with “Missing entry-point to Worker script or to assets directory”.

### HTTPS only

`public/_headers` sends `Strict-Transport-Security: max-age=31536000; includeSubDomains` on every response, so a browser that has visited the site once keeps using `https://`. A static site cannot redirect by scheme itself, and Workers static assets rejects host- or scheme-based `_redirects` rules, so the redirect from `http://` has to be switched on in the Cloudflare dashboard: **SSL/TLS → Edge Certificates → Always Use HTTPS** (on). Without it, `http://` copies of pages stay reachable and show up in Google Search Console as duplicates of the `https://` URLs. Canonical links, the sitemap and `robots.txt` already use `https://` (from `url` in `src/lib/site.mjs`).

References: [Workers static assets configuration](https://developers.cloudflare.com/workers/static-assets/binding/) and [HTML routing](https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/).

## Deploy to Cloudflare Pages

1. Push this source to the GitHub repository.
2. In Cloudflare Pages, connect the repository and select the production branch.
3. Build command: `npm run build`.
4. Output directory: `dist`.
5. Set `NODE_VERSION=22`.
6. Add the custom domain and make sure `url` in `src/lib/site.mjs` matches it, then rebuild.

No migrations or runtime bindings are required.

## Design and content

The design comes from one object: a stained tissue section on a glass slide under a brightfield microscope. White is the glass, and color is always a stain with a meaning:

- Violet (hematoxylin, `#34206B`): the nucleus and DNA; also headings and main buttons.
- Pink (eosin, `#E0568F`): cytoplasm and protein.
- Green (fast green, `#0B7F78`): plant-only structures and energy.
- Red (safranin, `#C21F3A`): recessive alleles, stop codons, errors, and the ring around a highlighted structure.

The home page opens on a dicot stem in cross-section, computed cell by cell by `scripts/stem-section.mjs` (`npm run stem-section` writes the WebP files in `public/img/`). Tools are chosen from a tray of microscope slides (`Slide.astro`); each slide carries that tool's own stained specimen, drawn by `src/lib/specimens.mjs`. The slide shape is used for choosing a tool and nothing else.

On every tool page the heading, the printable activity and Share to Google Classroom sit in one row, and the tool follows at once; the introduction is below the tool (`ToolAbout.astro`). Under 560 px wide the explorer drawings switch to a phone arrangement, so their labels stay readable: each tool module draws both, for the boxes in `view` and `narrowView`.

Type is Alegreya Sans (SIL Open Font License), served from `public/fonts/`; no font is loaded from another site. Calculator inputs, including typed DNA sequences, stay on-device. The About page explains model assumptions, rounding, and local storage, and notes that nothing on the site is medical advice.

## Source structure

- `src/lib/genetics.mjs`, `molecular.mjs`, `population.mjs`: independently tested biology calculations.
- `src/lib/tools/*.mjs`: one module per generic explorer (`definition`, `explore`, `diagram`), registered in `src/lib/explorations.mjs`. Explorers listed there as `embedded` (the population word-problem solver) render inside a flagship page and get no `/tools/` route or catalog card.
- `src/lib/tool-examples.mjs`: worked examples under the explorers, built from each tool's own `explore()` output. Example links use a URL fragment (`#try=<mode>&<field>=<value>` for explorers, `#seq=<bases>&strand=<type>` for the DNA converter) to load the numbers into the calculator without creating a second URL for the page.
- `src/lib/organelles.mjs`, `lessons.mjs`, `practice.mjs`, `faqs.mjs`, `catalog.mjs`: editorial content and site map.
- `src/lib/activities.mjs`: classroom activities and answer keys, computed with the same modules as the tools.
- `src/lib/cell-diagram.mjs`: the animal and plant reference cells as SVG, drawn once for both the atlas diagram (`CellDiagram.astro`: names and links) and the label-the-cell quiz (`LabelQuiz.astro`: numbered pointers whose names stay hidden until revealed).
- `src/lib/label-quiz.mjs` (the quiz’s structures and functions, built from `organelles.mjs` and the pointers in `cell-diagram.mjs`) and `label-quiz-score.mjs` (typed-answer checking, scoring, shuffling; no imports, so it is all the browser loads).
- `src/lib/cell3d-share.mjs` (share-link state, no imports), `cell3d.mjs` (structure list and info-card text drawn from `organelles.mjs`), `cell3d-models.mjs` (the procedural Three.js scenes, testable in Node), and `cell3d-viewer.mjs` (renderer, controls, labels, picking; loaded lazily).
- `src/lib/format.mjs`, `svg.mjs`: shared formatting, validation, palette, and SVG chart helpers.
- `src/components`: Astro markup and progressively enhanced custom elements.
- `src/pages`: prerendered routes.
- `src/lib/tray.mjs`, `specimens.mjs`: the order of the slide tray and the drawing on each slide.
- `src/styles/base.css`: fonts, color tokens, type scale, header, footer, and page-level layout.
- `src/styles/lab.css`: the workbench shared by every tool, slides, lists, tables, and practice states.
- `src/styles/print.css`: worksheets, activities, and printables on A4 or Letter.
- `tests/*.test.mjs`: calculation and content regression tests.

For printables, use A4 or Letter paper at 100% scale, disable browser headers/footers, and verify the 20 mm reference line.

Do not commit `node_modules`, `dist`, `.env`, or local runtime files.

## llms.txt

`public/llms.txt` is a plain-text guide to the site for AI assistants (see llmstxt.org): one line per page with
its title and description. ChatGPT is one of the site's main sources of visitors, and it can only recommend a
tool it can read about. The file is generated from the built pages, so regenerate it after changing a title or
description, or adding a page:

```sh
npm run build && npm run llms
```

`tests/llms.test.mjs` fails if a tool is missing from the file.
