# micheal-lanham.com

Micheal Lanham’s personal website features his books, interactive AI demos, architecture reviews and training workshops.

Live at https://micheal-lanham.com/ on GitHub Pages.

## Stack and structure

Vite 7, React 19, TypeScript, Tailwind 3, React Router and Three.js. The homepage introduces Micheal and four ideas behind his work on learning agents. Books, courses and demos share the homepage palette in `src/helix.css` and `src/collections.css`. Services and standalone games keep the paper, ink and brass palette shared by `public/demos/kit/darwin-engine.css` and `src/index.css`.

`scripts/prerender.mjs` uses `src/entry-server.tsx` to generate HTML for every content route, plus a 404 page, sitemap, and robots.txt. The browser hydrates the same route tree. Keep `PAGE_PATHS` in `src/lib/metadata.ts` aligned with the data and router when adding page types.

## Ideas in 3D

- Edit the explanations, labels and related resources for instinctual learning, agent harnesses, metacognition and Directed Intelligent Evolution in `src/data/ideas.ts`. Each idea has its own URL fragment and two views.
- The opening illustration is `public/helix/nautilus.webp`. The diagrams use procedural Three.js models in `src/components/helix/models.ts`. The renderer loads as the selected diagram comes into view. Drag or use the rotation buttons to turn it. Each comparison changes the model, caption and callouts. Reduced motion switches views immediately.
- Book models in `src/components/helix/bookModel.ts` use the existing cover files. Their spines, reading guides and provisional title cards come from the book metadata. A title with no official artwork uses a typographic cover marked in development.
- Demo and filmmaking comparisons are defined in `src/data/diagrams.ts`. The diagrams in `lessonModels.ts` share the studio and controls with the homepage. The film camera uses two framings of the same still from The Traveler.
- After changing the models or camera, run `npm run ideas` with local Chrome and WebGL 2 to regenerate the 18 WebP stills and their label positions in `src/data/idea-pins.json`. Browsers without WebGL can still compare both views. The prerendered pages keep the library, games and course content available without JavaScript. See `tests/collections.spec.ts` for the collection checks.
- The site guide in `src/lib/helix.ts` uses the current page, idea and view to find relevant written answers and public resource descriptions. It runs in the browser without API keys, a model server or saved conversations. Browser checks live in `tests/helix.spec.ts`.

## Editing content

- **Book bibliography:** `src/components/books/booksData.ts`. Verify titles, dates, ISBNs, and destinations against publisher listings before editing.
- **Book discovery, audiences, early access, covers:** `src/data/books.ts`.
- **Services and inquiry prompts:** `src/data/services.ts`. Scope and schedule are agreed per engagement; do not add unconfirmed promises.
- **Demos:** `src/data/demos.ts`, including `UNITY_GUIDES` (How to play and a text description for the Unity games, repeated in each game's `index.html`; a test keeps the two identical). Original standalone game URLs are preserved under `public/demos/`.
- **Courses and lesson downloads:** `src/data/courses.ts` holds the modules, lessons and release dates; `src/data/course-downloads.json` maps a lesson code to its public Google Drive folder (a plain URL, or `{ "drive": …, "youtube": … }`), filled in as lessons go out. A lesson's links appear only once its release time (16:00 UTC on its release day) has passed at build time (`__BUILD_TIME__` in `vite.config.ts`), so the prerendered HTML and hydration agree; `deploy.yml` rebuilds the site daily at 16:10 UTC to publish each morning's links. The course's playlist and trailer links in `courses.ts` switch on the same way (`liveFrom`), from the trailer's release time. The course art lives in `public/courses/`.
- **Biography and homepage copy:** `src/sections/`.
- **Email address:** `src/data/contact.ts`.
- **Page metadata:** `src/lib/metadata.ts`; default social tags and font preloads: `index.html`.
- **Fonts:** self-hosted subsets in `public/fonts/` (with their OFL licences), declared in `src/index.css` for the site and `public/fonts/fonts.css` for the demo pages. `scripts/subset-fonts.py` rebuilds them; it is needed only to change the character set or weights.
- **Image sources:** `public/asset-sources.txt` documents the publisher-sourced author photograph and book covers, and the AI-generated course art. After adding or replacing a cover in `public/books/`, course art in `public/courses/`, or the portrait, run `npm run images` to rebuild the responsive WebP files in `public/img/` and `src/data/images.json`; `npm test` fails until you do.
- **Icons:** after changing `public/logo.svg`, run `npm run icons` to rebuild `apple-touch-icon.png` and `favicon.ico`.
- **Social cards:** after changing a book, a demo, the portrait or the logo, run `npm run social` (needs Chrome) to rebuild `public/social/` and `src/data/social.json`; `npm test` fails until you do.

## Run and verify

```sh
npm ci
npm run dev
npm run lint
npm test
npm run build
npm run preview -- --port 4173
```

Browser tests use installed Google Chrome locally. Against a running production preview, set `SITE_URL=http://127.0.0.1:4173` and `STATIC_CHECK=1`, then run `npm run test:browser`. Without these variables, tests target the development server on port 3000 and skip the static HTML check. CI installs Chromium and starts its own production preview.

Tests cover narrow layouts, keyboard focus, book filters, direct shared links and `index.html` aliases, hydration after the year changes, the 404 metadata, service inquiries, demo loading/recovery (including the Unity phone notice, standalone errors and the embed at 1,024 px), all three concept games, scene by scene, reduced motion, automated accessibility (WCAG tags plus heading order and label-in-name), self-hosted fonts with no third-party requests, and HTML without JavaScript. `npm test` checks that the responsive images, the social cards and the palette are current.

## Publish

Push to `main`. `.github/workflows/deploy.yml` installs dependencies, lints, runs `npm test`, builds all static pages, runs browser checks, and publishes `dist/` to GitHub Pages. Verify the workflow succeeds and inspect the live site after deployment.

Do not hand-edit `dist/`. GitHub Pages serves the generated `index.html` files at nested routes and the generated `404.html` for missing pages. The original game folders, CNAME, and social assets are copied from `public/`.

## Demos

The Selection Engine (a companion to *Self-Improving Agents*), The Instinct Engine and The Difference Engine (companions to *The Instinctual Learning Agent Harness*) are native browser games. The retired Proof Gate and Helix Garden addresses redirect to The Selection Engine. The Perceptron, Multilayer Perceptron, and Autoencoder games are the original Unity WebGL teaching builds. They share one copy of the Unity 2019.3 engine in `public/demos/unity-2019.3/`, where `unity-player.js` starts each game with a status line, in-page errors with Try again, and a desktop-required notice on phones (skipped with `?device=any`). Desktop visitors may also choose an embedded player.

## History and licence

The first version (August 2026) was a single handwritten `index.html`, retained in git history at `7bb898d`. The repository uses GPL-3.0. Publisher names and book cover artwork remain the property of their respective owners.
